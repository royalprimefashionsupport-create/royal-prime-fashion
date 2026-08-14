import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem } from '../types';
import { PROMO_CODES } from '../data/products';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { useNavigation } from './NavigationContext';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, size?: string, color?: string, quantity?: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  appliedPromo: string | null;
  discountAmount: number;
  totalAmount: number;
  applyPromo: (code: string) => { success: boolean; message: string };
  removePromo: () => void;
}

const CART_STORAGE_KEY = 'royal_prime_cart_v1';
const PROMO_STORAGE_KEY = 'royal_prime_promo_v1';
const FREE_SHIPPING_THRESHOLD = 1999;
const STANDARD_SHIPPING_FEE = 99;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedPromo, setAppliedPromo] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PROMO_STORAGE_KEY) || null;
    } catch {
      return null;
    }
  });

  const { showToast } = useToast();
  const { user, isLoggedIn } = useAuth();
  const { navigateTo } = useNavigation();

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      if (appliedPromo) {
        localStorage.setItem(PROMO_STORAGE_KEY, appliedPromo);
      } else {
        localStorage.removeItem(PROMO_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to save promo to localStorage', e);
    }
  }, [appliedPromo]);

  const addToCart = (product: Product, size?: string, color?: string, quantity: number = 1) => {
    if (!isLoggedIn || !user) {
      showToast('Please sign in to your Royal Prime account to add items to cart.', 'info');
      navigateTo('login');
      return;
    }

    const selectedSize = size || product.sizes[0] || 'L';
    const selectedColor = color || product.colors[0]?.name || 'Standard';

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prevCart, { product, selectedSize, selectedColor, quantity }];
      }
    });

    showToast(`Added ${quantity}x "${product.name}" (${selectedSize}) to Cart`, 'success');
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor === color
          )
      )
    );
    showToast('Item removed from cart', 'info');
  };

  const updateQuantity = (productId: string, size: string, color: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId, size, color);
      return;
    }

    setCart((prev) =>
      prev.map((item) => {
        if (
          item.product.id === productId &&
          item.selectedSize === size &&
          item.selectedColor === color
        ) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const shippingFee = cart.reduce((total, item) => {
    const charge = Number(item.product.shippingCharge) || 0;
    return total + charge * item.quantity;
  }, 0);

  let discountAmount = 0;
  if (appliedPromo && PROMO_CODES[appliedPromo]) {
    const promo = PROMO_CODES[appliedPromo];
    if (subtotal >= promo.minOrder) {
      discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
    }
  }

  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const applyPromo = (code: string) => {
    const upperCode = code.trim().toUpperCase();
    if (!PROMO_CODES[upperCode]) {
      return { success: false, message: 'Invalid promo code' };
    }

    const promo = PROMO_CODES[upperCode];
    if (subtotal < promo.minOrder) {
      return {
        success: false,
        message: `This promo requires a minimum subtotal of ₹${promo.minOrder.toLocaleString('en-IN')}`,
      };
    }

    setAppliedPromo(upperCode);
    showToast(`Promo code "${upperCode}" applied! Saved ${promo.discountPercent}%`, 'success');
    return { success: true, message: `Promo code "${upperCode}" applied successfully!` };
  };

  const removePromo = () => {
    setAppliedPromo(null);
    showToast('Promo code removed', 'info');
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal,
        shippingFee,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        appliedPromo,
        discountAmount,
        totalAmount,
        applyPromo,
        removePromo,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
