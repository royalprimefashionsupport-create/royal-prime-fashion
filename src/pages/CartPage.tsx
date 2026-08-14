import React, { useState } from 'react';
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  Truck,
  Sparkles,
  Tag,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ChevronLeft,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export const CartPage: React.FC = () => {
  const { user, isLoggedIn } = useAuth();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    subtotal,
    shippingFee,
    freeShippingThreshold,
    appliedPromo,
    discountAmount,
    totalAmount,
    applyPromo,
    removePromo,
  } = useCart();

  const { navigateTo } = useNavigation();

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto text-amber-400 shadow-xl shadow-amber-500/10">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-2xl text-white uppercase tracking-wider mb-2">
            MEMBER LOGIN REQUIRED
          </h1>
          <p className="text-zinc-400 text-xs max-w-sm mx-auto leading-relaxed">
            Please sign in with your Royal Prime account to view your shopping cart, manage items, and proceed to checkout.
          </p>
        </div>
        <button
          onClick={() => navigateTo('login')}
          className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-400 text-black font-extrabold text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-[1.02] transition-all"
        >
          Sign In / Register Now
        </button>
      </div>
    );
  }

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    if (!promoCodeInput.trim()) return;

    const res = applyPromo(promoCodeInput);
    if (!res.success) {
      setPromoError(res.message);
    } else {
      setPromoCodeInput('');
    }
  };

  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-500">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-white uppercase tracking-wider mb-2">
          YOUR CART IS EMPTY
        </h1>
        <p className="text-zinc-400 text-sm max-w-md mx-auto mb-8">
          You haven't added any Royal Prime streetwear items to your cart yet. Explore our latest baggy jeans, tactical cargos, and heavyweight hoodies.
        </p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-105 transition-all inline-flex items-center gap-2"
        >
          Explore Streetwear Collection <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-tight">
            MY SHOPPING CART
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {cart.length} item{cart.length > 1 ? 's' : ''} ready for express checkout
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-400 hover:underline font-semibold flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Cart
        </button>
      </div>

      {/* Free Express Shipping Progress Bar */}
      <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-2 text-white uppercase">
            <Truck className="w-4 h-4 text-amber-400" />
            {subtotal >= freeShippingThreshold ? (
              <span className="text-amber-400">YOU HAVE UNLOCKED FREE EXPRESS SHIPPING!</span>
            ) : (
              <span>
                Add &#8377;{amountToFreeShipping.toLocaleString('en-IN')} more to unlock FREE Express Shipping
              </span>
            )}
          </span>
          <span className="text-zinc-400">{Math.round(freeShippingProgress)}%</span>
        </div>
        <div className="w-full bg-zinc-950 rounded-full h-2 overflow-hidden border border-zinc-800">
          <div
            className="bg-gradient-to-r from-amber-500 to-amber-300 h-full rounded-full transition-all duration-500"
            style={{ width: `${freeShippingProgress}%` }}
          />
        </div>
      </div>

      {/* Main Grid: Cart Items + Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item, idx) => (
            <div
              key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}-${idx}`}
              className="p-4 sm:p-5 bg-zinc-900/80 border border-zinc-800/80 rounded-2xl flex flex-col sm:flex-row items-center gap-4 hover:border-zinc-700 transition-all"
            >
              {/* Image */}
              <div
                onClick={() => navigateTo('product-details', { productId: item.product.id })}
                className="w-24 h-32 rounded-xl overflow-hidden bg-black shrink-0 cursor-pointer border border-zinc-800"
              >
                <img
                  src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Product Info */}
              <div className="flex-grow space-y-1 text-center sm:text-left w-full">
                <span className="text-[10px] font-bold text-amber-400 tracking-widest uppercase">
                  {item.product.category}
                </span>
                <h3
                  onClick={() => navigateTo('product-details', { productId: item.product.id })}
                  className="font-display font-bold text-sm text-white hover:text-amber-300 transition-colors cursor-pointer line-clamp-1"
                >
                  {item.product.name}
                </h3>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-zinc-400 pt-1">
                  <span className="bg-zinc-950 px-2.5 py-0.5 rounded-md border border-zinc-800 font-bold text-zinc-300">
                    Size: {item.selectedSize}
                  </span>
                  <span className="bg-zinc-950 px-2.5 py-0.5 rounded-md border border-zinc-800 font-medium text-zinc-300">
                    Color: {item.selectedColor}
                  </span>
                </div>

                <p className="font-display font-extrabold text-base text-white pt-2">
                  &#8377;{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  {item.quantity > 1 && (
                    <span className="text-xs text-zinc-500 font-normal ml-2">
                      (&#8377;{item.product.price.toLocaleString('en-IN')} each)
                    </span>
                  )}
                </p>
              </div>

              {/* Quantity Controls & Delete */}
              <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                <div className="flex items-center border border-zinc-800 bg-zinc-950 rounded-xl">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        item.selectedSize,
                        item.selectedColor,
                        item.quantity - 1
                      )
                    }
                    className="px-3 py-1.5 text-zinc-400 hover:text-white font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 text-xs font-bold text-white">{item.quantity}</span>
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        item.selectedSize,
                        item.selectedColor,
                        item.quantity + 1
                      )
                    }
                    className="px-3 py-1.5 text-zinc-400 hover:text-white font-bold"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() =>
                    removeFromCart(item.product.id, item.selectedSize, item.selectedColor)
                  }
                  className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={() => navigateTo('shop')}
            className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1 pt-2"
          >
            <ChevronLeft className="w-4 h-4" /> Continue Shopping
          </button>
        </div>

        {/* Price Summary & Promo Code Panel */}
        <div className="space-y-6">
          {/* Promo Code Box */}
          <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase">
              <Tag className="w-4 h-4 text-amber-400" />
              Apply Promo Code
            </div>

            {appliedPromo ? (
              <div className="flex items-center justify-between bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl text-xs">
                <div className="flex items-center gap-2 text-amber-400 font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>PROMO: {appliedPromo}</span>
                </div>
                <button
                  onClick={removePromo}
                  className="text-xs text-zinc-400 hover:text-white underline font-semibold"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. PRIME20, PRIME10"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    className="bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 px-3 py-2.5 rounded-xl focus:outline-none focus:border-amber-500 w-full uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase rounded-xl shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {promoError && (
                  <p className="text-[11px] text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {promoError}
                  </p>
                )}
                <p className="text-[10px] text-zinc-500">
                  Try <strong className="text-zinc-300">PRIME20</strong> for 20% off over &#8377;1,999 or <strong className="text-zinc-300">ROYALFIRST</strong> for 15% off.
                </p>
              </form>
            )}
          </div>

          {/* Order Summary Box */}
          <div className="p-6 bg-zinc-900/90 border border-zinc-800 rounded-3xl space-y-4">
            <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider pb-3 border-b border-zinc-800">
              ORDER SUMMARY
            </h3>

            <div className="space-y-2.5 text-xs text-zinc-300">
              <div className="flex justify-between">
                <span>Subtotal ({cart.length} items)</span>
                <span className="font-bold text-white">&#8377;{subtotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span>Shipping Charge</span>
                  {shippingFee === 0 ? (
                    <span className="text-amber-400 font-bold uppercase">FREE SHIPPING</span>
                  ) : (
                    <span className="font-bold text-white">&#8377;{shippingFee.toLocaleString('en-IN')}</span>
                  )}
                </div>

                {/* Per-Product Shipping Breakdown */}
                {cart.length > 0 && (
                  <div className="mt-1.5 pt-2 border-t border-zinc-800/60 space-y-1 bg-zinc-950/60 p-2.5 rounded-xl text-[11px]">
                    <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mb-1">
                      Shipping Breakdown
                    </p>
                    {cart.map((item, idx) => {
                      const unitCharge = Number(item.product.shippingCharge) || 0;
                      const itemTotalShipping = unitCharge * item.quantity;
                      return (
                        <div key={idx} className="flex justify-between text-zinc-400 gap-2">
                          <span className="truncate max-w-[170px]">
                            {item.product.name} {item.quantity > 1 ? `(${item.quantity}x)` : ''}
                          </span>
                          <span>
                            {itemTotalShipping === 0 ? (
                              <span className="text-emerald-400 font-medium">FREE</span>
                            ) : (
                              <span>&#8377;{itemTotalShipping.toLocaleString('en-IN')}</span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-amber-400 font-bold">
                  <span>Promo Discount</span>
                  <span>-&#8377;{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="pt-3 border-t border-zinc-800 flex justify-between items-baseline">
                <span className="font-display font-bold text-sm text-white uppercase">Grand Total</span>
                <span className="font-display font-extrabold text-2xl text-amber-400">
                  &#8377;{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={() => navigateTo('checkout')}
              className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 text-[11px] text-zinc-500 text-center flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              100% Secure Checkout &bull; Encrypted SSL
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
