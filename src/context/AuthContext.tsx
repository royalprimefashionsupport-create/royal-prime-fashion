import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Address, Order, OrderStatus } from '../types';
import { useToast } from './ToastContext';
import { formatOrderTimestamp } from '../lib/dateUtils';
import {
  auth,
  googleProvider,
  signInWithPopup,
  firebaseSignOut,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  saveUserProfileToFirestore,
  db,
} from '../lib/firebase';
import { collection, doc, onSnapshot, setDoc, getDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message: string }>;
  register: (name: string, email: string, phone: string, pass: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  orders: Order[];
  addOrder: (order: Order) => void;
  getOrderById: (orderId: string) => Order | undefined;
  fetchOrderById: (orderId: string) => Promise<Order | undefined>;
  refreshOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  requestOrderCancellation: (orderId: string, reason: string) => Promise<{ success: boolean; message: string; order?: Order }>;
  reviewOrderCancellation: (orderId: string, action: 'APPROVE' | 'REJECT', rejectionReason?: string) => Promise<{ success: boolean; message: string; order?: Order }>;
  updateAddress: (address: Address) => void;
}

const USER_STORAGE_KEY = 'royal_prime_user_v1';
const ORDERS_STORAGE_KEY = 'royal_prime_orders_v1';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const { showToast } = useToast();

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userSnap.exists()) {
            const data = userSnap.data();
            const firestoreUser: User = {
              id: firebaseUser.uid,
              name: data.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Royal Member',
              email: firebaseUser.email || data.email || '',
              phone: data.phone || firebaseUser.phoneNumber || '',
              addresses: data.addresses || [],
            };
            setUser(firestoreUser);
            return;
          }
        } catch (e: any) {
          if (e?.message?.includes('Database is closing/hidden')) {
            console.debug('Auth user doc fetch paused: database is closing/hidden');
          } else {
            console.debug('Failed to fetch Firestore user doc:', e);
          }
        }

        const syncedUser: User = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Royal Member',
          email: firebaseUser.email || '',
          phone: firebaseUser.phoneNumber || '',
          addresses: [],
        };
        setUser(syncedUser);
      } else {
        setUser(null);
        setOrders([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync orders with Firebase Firestore when user or order changes
  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    try {
      // Listen to real-time order status updates from Firestore if available
      const unsubscribeDoc = onSnapshot(
        doc(db, 'userOrders', user.id),
        (snapshot) => {
          if (snapshot.exists()) {
            const remoteOrders = snapshot.data().orders;
            if (Array.isArray(remoteOrders)) {
              setOrders(remoteOrders);
            }
          }
        },
        (error) => {
          if (error?.message?.includes('Database is closing/hidden')) {
            console.debug('Orders listener paused: database is closing/hidden');
          } else {
            console.debug('Firestore live order listener info:', error.message);
          }
        }
      );

      return () => unsubscribeDoc();
    } catch (e) {
      console.debug('Firestore order sync fallback:', e);
    }
  }, [user?.id]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to save user state', e);
    }
  }, [user]);

  // Sync orders with Local Storage and Firestore when they change
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
        if (orders.length > 0) {
          setDoc(doc(db, 'userOrders', user.id), { orders }, { merge: true }).catch((e) =>
            console.debug('Failed to sync orders to Firestore:', e)
          );
        }
      } else {
        localStorage.removeItem(ORDERS_STORAGE_KEY);
      }
    } catch (e) {
      console.error('Failed to save orders state to LocalStorage/Firestore', e);
    }
  }, [orders, user?.id]);

  const login = async (email: string, pass: string): Promise<{ success: boolean; message: string }> => {
    if (!email || !pass) {
      return { success: false, message: 'Please enter both email and password' };
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;

      await saveUserProfileToFirestore(firebaseUser);

      const loggedUser: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || email.split('@')[0].toUpperCase(),
        email: firebaseUser.email || email,
        phone: firebaseUser.phoneNumber || '',
        addresses: user?.addresses?.length ? user.addresses : [],
      };

      setUser(loggedUser);
      showToast(`Welcome back, ${loggedUser.name}!`, 'success');
      return { success: true, message: 'Login successful' };
    } catch (err: any) {
      console.error('Firebase Login Error:', err);
      let errorText = '';
      if (err.code === 'auth/operation-not-allowed') {
        errorText = 'Email/Password Authentication is not enabled in the connected Firebase project.';
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        errorText = 'Incorrect email or password. Please try again or register.';
      } else if (err.code === 'auth/invalid-email') {
        errorText = 'Please enter a valid email address.';
      } else if (err.code === 'auth/user-disabled') {
        errorText = 'This account has been disabled. Please contact support.';
      } else if (err.code === 'auth/too-many-requests') {
        errorText = 'Access disabled due to many failed attempts. Try again later.';
      } else if (err.code === 'auth/network-request-failed') {
        errorText = 'Network error. Please check your internet connection.';
      } else if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key') {
        errorText = 'Firebase API key is invalid. Check the Firebase configuration.';
      } else if (err.code) {
        errorText = `Firebase error: [${err.code}] - [${err.message || 'An unexpected error occurred'}]`;
      } else {
        errorText = err.message || 'Login failed. Please check your credentials and try again.';
      }
      showToast(errorText, 'error');
      return { success: false, message: errorText };
    }
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; message: string }> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const firebaseUser = result.user;

      // Save user profile safely to Firestore
      try {
        await saveUserProfileToFirestore(firebaseUser);
      } catch (e) {
        console.error('Firestore user profile save error on Google sign in:', e);
      }

      const googleUser: User = {
        id: firebaseUser.uid,
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Royal Member',
        email: firebaseUser.email || '',
        phone: firebaseUser.phoneNumber || user?.phone || '',
        addresses: user?.addresses?.length ? user.addresses : [],
      };

      setUser(googleUser);
      showToast(`Welcome to Royal Prime, ${googleUser.name}!`, 'success');
      return { success: true, message: 'Google Authentication successful' };
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      let errorText = '';

      if (err.code === 'auth/operation-not-allowed') {
        errorText = 'Google Authentication is not enabled in the connected Firebase project.';
      } else if (err.code === 'auth/popup-closed-by-user') {
        errorText = 'Sign-in window was closed before completion.';
      } else if (err.code === 'auth/popup-blocked') {
        errorText = 'Pop-up window was blocked by browser. Please allow popups or open in a new tab.';
      } else if (err.code === 'auth/cancelled-popup-request') {
        errorText = 'Previous sign-in request was cancelled.';
      } else if (err.code === 'auth/unauthorized-domain') {
        errorText = 'This domain is not authorized in Firebase Auth settings. Please add this domain under Firebase Console -> Authentication -> Settings -> Authorized domains.';
      } else if (err.code === 'auth/invalid-continue-uri') {
        errorText = 'Invalid continue URI for Firebase Auth redirect. Please verify authorized domains in Firebase Console or try again.';
      } else if (err.code) {
        errorText = `Firebase error: [${err.code}] - [${err.message || 'An unexpected error occurred'}]`;
      } else {
        errorText = err.message || 'Google Sign-In failed. Please try again.';
      }

      showToast(errorText, 'error');
      return { success: false, message: errorText };
    }
  };

  const register = async (
    name: string,
    email: string,
    phone: string,
    pass: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!name || !email || !phone || !pass) {
      return { success: false, message: 'Please complete all required fields' };
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
      const firebaseUser = userCredential.user;

      // Update Firebase Auth profile display name
      if (auth.currentUser) {
        try {
          await updateProfile(auth.currentUser, { displayName: name });
        } catch (e) {
          console.warn('Failed to update auth display name:', e);
        }
      }

      // Firestore profile creation happens ONLY after Firebase user creation succeeds.
      // If Firestore fails after authentication succeeds, handle profile save separately without failing the registration response.
      try {
        await saveUserProfileToFirestore(firebaseUser, { phone });
      } catch (e) {
        console.error('Firestore user profile save error:', e);
      }

      const newUser: User = {
        id: firebaseUser.uid,
        name,
        email: firebaseUser.email || email,
        phone,
        addresses: [
          {
            fullName: name,
            phone,
            email,
            addressLine: '',
            city: '',
            state: '',
            pincode: '',
            isDefault: true,
          },
        ],
      };

      setUser(newUser);
      showToast(`Welcome to Royal Prime Fashion, ${name}!`, 'success');
      return { success: true, message: 'Account registered successfully' };
    } catch (err: any) {
      console.error('Firebase Registration Error:', err);
      let errorText = '';
      if (err.code === 'auth/email-already-in-use') {
        errorText = 'This email is already registered. Please sign in.';
      } else if (err.code === 'auth/invalid-email') {
        errorText = 'Please enter a valid email address.';
      } else if (err.code === 'auth/weak-password') {
        errorText = 'Password is too weak. Please choose a stronger password.';
      } else if (err.code === 'auth/network-request-failed') {
        errorText = 'Network error. Please check your internet connection.';
      } else if (err.code === 'auth/api-key-not-valid' || err.code === 'auth/invalid-api-key') {
        errorText = 'Firebase API key is invalid. Check the Firebase configuration.';
      } else if (err.code === 'auth/operation-not-allowed') {
        errorText = 'Email/Password Authentication is not enabled in the connected Firebase project.';
      } else if (err.code) {
        errorText = `Firebase error: [${err.code}] - [${err.message || 'An unexpected error occurred'}]`;
      } else {
        errorText = err.message || 'Registration failed. Please try again.';
      }
      showToast(errorText, 'error');
      return { success: false, message: errorText };
    }
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (e) {
      console.error('Firebase SignOut error', e);
    }
    setUser(null);
    showToast('Logged out successfully', 'info');
  };

  const refreshOrders = async (): Promise<void> => {
    if (!user) {
      setOrders([]);
      return;
    }
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.orders)) {
          const userOrdersList = data.orders.filter(
            (o: Order) =>
              o.userId === user.id ||
              (o.shippingAddress?.email &&
                o.shippingAddress.email.toLowerCase() === user.email.toLowerCase())
          );
          setOrders(userOrdersList);
        }
      }
    } catch (e) {
      console.debug('Failed to refresh orders from server:', e);
    }
  };

  useEffect(() => {
    refreshOrders();
  }, []);

  const addOrder = (order: Order) => {
    const formattedDate = formatOrderTimestamp(order.createdAt || order.date || new Date());
    const initialTimestamps = {
      'Order Placed': formattedDate,
      ...(order.status && order.status !== 'Order Placed' ? { [order.status]: formattedDate } : {}),
      ...(order.stageTimestamps || {}),
    };
    const orderWithTimestamps: Order = {
      ...order,
      createdAt: order.createdAt || new Date().toISOString(),
      stageTimestamps: initialTimestamps,
    };
    setOrders((prev) => [orderWithTimestamps, ...prev.filter((o) => o.id !== orderWithTimestamps.id)]);
    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderWithTimestamps),
    }).catch((e) => console.debug('Failed to sync order to server:', e));
  };

  const getOrderById = (orderId: string) => {
    return orders.find((o) => o.id === orderId);
  };

  const fetchOrderById = async (orderId: string): Promise<Order | undefined> => {
    const existing = orders.find((o) => o.id === orderId);
    if (existing && existing.paymentStatus === 'PAID') {
      return existing;
    }

    try {
      const verifyRes = await fetch('/api/cashfree/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const verifyData = await verifyRes.json();
      if (verifyData.order) {
        addOrder(verifyData.order);
        return verifyData.order;
      }
    } catch (e) {
      console.debug('Verify payment fetch error:', e);
    }

    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.order) {
          addOrder(data.order);
          return data.order;
        }
      }
    } catch (e) {
      console.debug('Get order by ID fetch error:', e);
    }

    return existing;
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    const nowStr = formatOrderTimestamp(new Date());

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const updatedTimestamps = {
            ...(ord.stageTimestamps || {}),
            [newStatus]: nowStr,
          };
          return {
            ...ord,
            status: newStatus,
            stageTimestamps: updatedTimestamps,
          };
        }
        return ord;
      })
    );

    fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    }).catch((e) => console.debug('Failed to sync status update to server:', e));

    showToast(`Order #${orderId} status updated to: ${newStatus}`, 'info');
  };

  const requestOrderCancellation = async (
    orderId: string,
    reason: string
  ): Promise<{ success: boolean; message: string; order?: Order }> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        addOrder(data.order);
        showToast('Cancellation request submitted for Admin approval', 'info');
        return { success: true, message: 'Cancellation request submitted', order: data.order };
      }
      const err = data.error || 'Failed to submit cancellation request';
      showToast(err, 'error');
      return { success: false, message: err };
    } catch (e: any) {
      console.error('Request cancellation error:', e);
      // Fallback local update if offline
      let updatedOrder: Order | undefined;
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            updatedOrder = {
              ...ord,
              cancellationRequest: {
                status: 'PENDING',
                reason,
                requestedAt: new Date().toISOString(),
              },
            };
            return updatedOrder;
          }
          return ord;
        })
      );
      showToast('Cancellation request submitted for Admin approval', 'info');
      return { success: true, message: 'Cancellation request submitted', order: updatedOrder };
    }
  };

  const reviewOrderCancellation = async (
    orderId: string,
    action: 'APPROVE' | 'REJECT',
    rejectionReason?: string
  ): Promise<{ success: boolean; message: string; order?: Order }> => {
    try {
      const res = await fetch(`/api/orders/${orderId}/review-cancellation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, rejectionReason }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        addOrder(data.order);
        showToast(`Cancellation request ${action === 'APPROVE' ? 'APPROVED' : 'REJECTED'}`, action === 'APPROVE' ? 'success' : 'info');
        return { success: true, message: `Cancellation ${action.toLowerCase()}d`, order: data.order };
      }
      const err = data.error || 'Failed to review cancellation request';
      showToast(err, 'error');
      return { success: false, message: err };
    } catch (e: any) {
      console.error('Review cancellation error:', e);
      let updatedOrder: Order | undefined;
      setOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId && ord.cancellationRequest) {
            if (action === 'APPROVE') {
              updatedOrder = {
                ...ord,
                status: 'Cancelled',
                paymentStatus: ord.paymentStatus === 'PAID' ? 'CANCELLED' : ord.paymentStatus,
                cancellationRequest: {
                  ...ord.cancellationRequest,
                  status: 'APPROVED',
                  reviewedAt: new Date().toISOString(),
                },
              };
            } else {
              updatedOrder = {
                ...ord,
                cancellationRequest: {
                  ...ord.cancellationRequest,
                  status: 'REJECTED',
                  rejectionReason,
                  reviewedAt: new Date().toISOString(),
                },
              };
            }
            return updatedOrder;
          }
          return ord;
        })
      );
      showToast(`Cancellation request ${action === 'APPROVE' ? 'APPROVED' : 'REJECTED'}`, action === 'APPROVE' ? 'success' : 'info');
      return { success: true, message: `Cancellation ${action.toLowerCase()}d`, order: updatedOrder };
    }
  };

  const updateAddress = (address: Address) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      addresses: [address],
    };
    setUser(updatedUser);
    setDoc(doc(db, 'users', user.id), { addresses: [address] }, { merge: true }).catch(() => {});
    showToast('Delivery address updated', 'success');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        login,
        loginWithGoogle,
        register,
        logout,
        orders,
        addOrder,
        getOrderById,
        fetchOrderById,
        refreshOrders,
        updateOrderStatus,
        requestOrderCancellation,
        reviewOrderCancellation,
        updateAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
