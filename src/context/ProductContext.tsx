import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { PRODUCTS_DATA } from '../data/products';

interface ProductContextType {
  products: Product[];
  loading: boolean;
  deletingProductId: string | null;
  deleteProduct: (id: string) => Promise<void>;
  createProduct: (product: Partial<Product>) => Promise<Product>;
  updateProduct: (product: Product) => Promise<void>;
  toggleProductStock: (id: string) => Promise<void>;
  refreshProducts: () => Promise<void>;
}

const ProductContext = createContext<ProductContextType | undefined>(undefined);

export const ProductProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('royal_prime_admin_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Failed to parse cached products from localStorage', e);
    }
    return PRODUCTS_DATA;
  });

  const [loading, setLoading] = useState(true);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

  // Sync with Firestore collection 'products'
  useEffect(() => {
    let unsubscribe: () => void = () => {};
    let isMounted = true;

    const productsRef = collection(db, 'products');
    const unsub = onSnapshot(
      productsRef,
      (snapshot) => {
        if (!isMounted) return;

        if (snapshot.empty) {
          // If empty and not seeded yet, seed default products once
          if (!localStorage.getItem('royal_prime_seeding_done')) {
            localStorage.setItem('royal_prime_seeding_done', 'true');
            console.log('Firestore products collection is empty. Seeding default products...');
            Promise.all(
              PRODUCTS_DATA.map((item) => {
                const itemWithTime = {
                  ...item,
                  createdAt: new Date().toISOString(),
                  status: item.status || 'Active',
                };
                return setDoc(doc(db, 'products', item.id), itemWithTime).catch((err) => {
                  console.warn(`Failed to seed item ${item.id}:`, err);
                });
              })
            );
          }
          setLoading(false);
          return;
        }

        // Mark seeding as done if collection has documents
        localStorage.setItem('royal_prime_seeding_done', 'true');

        // Map all documents
        const fetchedProducts: Product[] = snapshot.docs.map((d) => {
          const data = d.data() as Product;
          return {
            ...data,
            id: data.id || d.id,
          };
        });

        // SORTING: Ensure new products appear first (descending by createdAt or id)
        const sortedProducts = [...fetchedProducts].sort((a, b) => {
          const dateA = a.createdAt || '';
          const dateB = b.createdAt || '';
          if (dateA && dateB) {
            return dateB.localeCompare(dateA);
          }
          return b.id.localeCompare(a.id);
        });

        setProducts(sortedProducts);

        try {
          localStorage.setItem('royal_prime_admin_products', JSON.stringify(sortedProducts));
        } catch (e) {
          console.error('Error saving products to localStorage', e);
        }

        setLoading(false);
      },
      (error) => {
        if (!isMounted) return;

        if (error?.message?.includes('Database is closing/hidden')) {
          console.debug('Firestore products listener paused: database is closing/hidden');
          return;
        }
        console.error('Firestore products listener error:', error);
        setLoading(false);
      }
    );

    if (isMounted) {
      unsubscribe = unsub;
    } else {
      unsub();
    }

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const refreshProducts = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'products'));
      if (!snapshot.empty) {
        const list: Product[] = snapshot.docs.map((d) => ({
          ...(d.data() as Product),
          id: (d.data() as Product).id || d.id,
        }));
        setProducts(list);
        try {
          localStorage.setItem('royal_prime_admin_products', JSON.stringify(list));
        } catch (e) {}
      }
    } catch (e: any) {
      if (e?.code === 'resource-exhausted' || e?.message?.includes('quota exceeded')) {
        console.warn('Firestore quota exceeded during refreshProducts.');
      } else {
        console.error('Error refreshing products from Firestore:', e);
      }
    }
  };

  const deleteProduct = async (id: string): Promise<void> => {
    setDeletingProductId(id);

    try {
      const directRef = doc(db, 'products', id);
      await deleteDoc(directRef);
    } catch (err: any) {
      console.error('Error deleting product from Firestore:', err);

      if (err?.code === 'resource-exhausted' || err?.message?.includes('quota exceeded')) {
        throw new Error('Product could not be deleted from Firestore because the Firestore quota has been exceeded.');
      }

      if (err?.code === 'permission-denied' || err?.message?.includes('permission')) {
        throw new Error('Permission denied: You must be an authorized admin to delete products.');
      }
      throw new Error(err?.message || 'Failed to delete product from Firestore.');
    } finally {
      setDeletingProductId(null);
    }
  };

  const createProduct = async (productData: Partial<Product>): Promise<Product> => {
    const newId = 'prod-' + Date.now().toString().slice(-6);
    const createdProduct: Product = {
      id: newId,
      createdAt: new Date().toISOString(),
      name: productData.name || 'Untitled Product',
      category: productData.category || 'Baggy',
      price: Number(productData.price) || 0,
      mrp: Number(productData.mrp || (Number(productData.price) || 0) * 1.5),
      discount:
        Math.round(
          (((Number(productData.mrp) || 0) - (Number(productData.price) || 0)) /
            (Number(productData.mrp) || 1)) *
            100
        ) || 0,
      rating: 5.0,
      reviewsCount: 1,
      images: productData.images?.length
        ? productData.images
        : ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=1000'],
      description: productData.description || 'Premium Royal Prime streetwear item.',
      fabric: productData.fabric || '100% Premium Cotton',
      fit: productData.fit || 'Oversized Fit',
      care: productData.care || 'Machine wash cold inside out',
      sizes: productData.sizes || ['S', 'M', 'L', 'XL'],
      colors: productData.colors || [{ name: 'Black', hex: '#000000' }],
      inStock: productData.inStock ?? true,
      stockQuantity: Number(productData.stockQuantity) || 0,
      codAvailable: productData.codAvailable ?? true,
      shippingCharge: Number(productData.shippingCharge) || 0,
      status: productData.status || 'Active',
      isNewArrival: productData.isNewArrival ?? true,
      isBestSeller: productData.isBestSeller ?? false,
      isTrending: productData.isTrending ?? false,
      isFeatured: productData.isFeatured ?? false,
      keywords: [(productData.name || '').toLowerCase(), (productData.category || '').toLowerCase()],
    };

    try {
      await setDoc(doc(db, 'products', createdProduct.id), createdProduct);
    } catch (e: any) {
      console.error('Error saving created product to Firestore:', e);
      if (e?.code === 'resource-exhausted' || e?.message?.includes('quota exceeded')) {
        throw new Error('Product could not be saved to Firestore because the Firestore quota has been exceeded.');
      }
      if (e?.code === 'permission-denied' || e?.message?.includes('permission')) {
        throw new Error('Permission denied: You must be an authorized admin to add products.');
      }
      throw new Error(e?.message || 'Failed to create product in Firestore.');
    }

    return createdProduct;
  };

  const updateProduct = async (updatedProduct: Product): Promise<void> => {
    try {
      await setDoc(doc(db, 'products', updatedProduct.id), updatedProduct, { merge: true });
    } catch (e: any) {
      console.error('Error updating product in Firestore:', e);
      if (e?.code === 'resource-exhausted' || e?.message?.includes('quota exceeded')) {
        throw new Error('Product could not be saved to Firestore because the Firestore quota has been exceeded.');
      }
      if (e?.code === 'permission-denied' || e?.message?.includes('permission')) {
        throw new Error('Permission denied: You must be an authorized admin to update products.');
      }
      throw new Error(e?.message || 'Failed to update product in Firestore.');
    }
  };

  const toggleProductStock = async (id: string): Promise<void> => {
    const target = products.find((p) => p.id === id);
    if (!target) return;

    const newStock = !target.inStock;

    try {
      const docRef = doc(db, 'products', id);
      await setDoc(docRef, { inStock: newStock }, { merge: true });
    } catch (e: any) {
      console.error('Error updating stock in Firestore:', e);
      if (e?.code === 'resource-exhausted' || e?.message?.includes('quota exceeded')) {
        throw new Error('Product could not be saved to Firestore because the Firestore quota has been exceeded.');
      }
      throw e;
    }
  };

  return (
    <ProductContext.Provider
      value={{
        products,
        loading,
        deletingProductId,
        deleteProduct,
        createProduct,
        updateProduct,
        toggleProductStock,
        refreshProducts,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return context;
};

