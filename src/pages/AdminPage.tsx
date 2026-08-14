import React, { useState, useEffect } from 'react';
import {
  Crown,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Star,
  CreditCard,
  Search,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
  RefreshCw,
  X,
  Eye,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Filter,
  Check,
  ChevronRight,
  LogOut,
  Sparkles,
  Layers,
  FolderPlus,
  Tag,
  ToggleLeft,
  ToggleRight,
  Info,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { useProducts } from '../context/ProductContext';
import { PRODUCTS_DATA, REVIEWS_DATA, getStoredCategories } from '../data/products';
import { Product, Order, OrderStatus, CategoryName, CategoryItem } from '../types';
import { auth, signInWithEmailAndPassword } from '../lib/firebase';
import { formatOrderTimestamp } from '../lib/dateUtils';

export const AdminPage: React.FC = () => {
  const { user, isLoggedIn, logout, orders, updateOrderStatus, reviewOrderCancellation } = useAuth();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

  const [rejectionModalOrder, setRejectionModalOrder] = useState<Order | null>(null);
  const [rejectionNote, setRejectionNote] = useState<string>('');

  // Admin session authentication gate state
  const [adminAuthEmail, setAdminAuthEmail] = useState('');
  const [adminAuthPassword, setAdminAuthPassword] = useState('');
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState<string | null>(null);

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    const hasAdminSession = localStorage.getItem('royal_prime_admin_session') === 'true';
    return !!(auth.currentUser || user) && hasAdminSession;
  });

  // Guard admin authentication: if user is not authenticated in Firebase, revoke admin dashboard session
  useEffect(() => {
    const hasAdminSession = localStorage.getItem('royal_prime_admin_session') === 'true';
    const activeFirebaseUser = auth.currentUser || user;
    if (!activeFirebaseUser && !hasAdminSession) {
      setIsAdminAuthenticated(false);
    } else if (activeFirebaseUser && hasAdminSession) {
      setIsAdminAuthenticated(true);
    }
  }, [user]);

  // Handle Admin Verification Gate Login with Real Firebase Authentication
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError(null);

    const emailTrimmed = adminAuthEmail.trim();
    if (!emailTrimmed || !adminAuthPassword) {
      setAdminAuthError('Incorrect email or password. Please try again.');
      return;
    }

    setAdminAuthLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, emailTrimmed, adminAuthPassword);
      const firebaseUser = userCredential.user;

      if (!firebaseUser) {
        throw new Error('Authentication failed');
      }

      setIsAdminAuthenticated(true);
      localStorage.setItem('royal_prime_admin_session', 'true');
      setAdminAuthError(null);
      showToast('Admin Superuser Access Verified', 'success');
    } catch (err: any) {
      console.error('Firebase Admin Login Error:', err);
      setIsAdminAuthenticated(false);
      localStorage.removeItem('royal_prime_admin_session');

      let errorMsg = 'Incorrect email or password. Please try again.';
      if (err.code === 'auth/operation-not-allowed') {
        errorMsg = 'Admin authentication method is currently unavailable.';
      } else if (
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/invalid-credential'
      ) {
        errorMsg = 'Incorrect email or password. Please try again.';
      } else if (err.code === 'auth/user-disabled') {
        errorMsg = 'This account has been disabled. Please contact system support.';
      } else if (err.code === 'auth/too-many-requests') {
        errorMsg = 'Access disabled temporarily due to many failed attempts. Try again later.';
      } else if (err.code === 'auth/invalid-email') {
        errorMsg = 'Please enter a valid email address.';
      } else {
        errorMsg = 'Incorrect email or password. Please try again.';
      }

      setAdminAuthError(errorMsg);
      showToast(errorMsg, 'error');
    } finally {
      setAdminAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem('royal_prime_admin_session');
    try {
      await logout();
    } catch (e) {
      // ignore
    }
    showToast('Admin Session Terminated', 'info');
    navigateTo('home');
  };

  // Active Admin Navigation Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'categories' | 'orders' | 'customers' | 'reviews' | 'cashfree'>('dashboard');

  // Categories State & Management
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>(() => {
    return getStoredCategories();
  });

  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [deletingCategoryInfo, setDeletingCategoryInfo] = useState<{
    category: CategoryItem;
    linkedProductCount: number;
  } | null>(null);

  const [newCat, setNewCat] = useState<Partial<CategoryItem>>({
    name: '',
    slug: '',
    image: '',
    tagline: '',
    status: 'Active',
  });

  const [categorySearch, setCategorySearch] = useState('');
  const [categoryStatusFilter, setCategoryStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  const saveCategoriesList = (updated: CategoryItem[]) => {
    setCategoriesList(updated);
    try {
      localStorage.setItem('royal_prime_admin_categories', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save categories list to storage', e);
    }
  };

  // Products state & actions powered by ProductContext (Firestore + local cache)
  const {
    products: productsList,
    deletingProductId,
    deleteProduct,
    createProduct,
    updateProduct,
    toggleProductStock,
  } = useProducts();

  // Product Modals & Deleting State
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProductInfo, setDeletingProductInfo] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingProductLoading, setIsDeletingProductLoading] = useState(false);

  // New Product Form State
  const [newProd, setNewProd] = useState<Partial<Product>>({
    name: '',
    category: 'Baggy',
    price: 1999,
    mrp: 2999,
    discount: 33,
    rating: 4.8,
    reviewsCount: 12,
    images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=1000'],
    description: '',
    fabric: '100% Premium Cotton',
    fit: 'Oversized Streetwear Fit',
    care: 'Machine wash cold',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Black', hex: '#000000' }],
    inStock: true,
    stockQuantity: 100,
    codAvailable: true,
    shippingCharge: 0,
    status: 'Active',
    isTrending: false,
    isNewArrival: true,
    isBestSeller: false,
    isFeatured: false,
    keywords: [],
  });

  // Product Search & Filter
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');

  // Order Management Modals & Filters
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('All');
  const [cashfreeSyncing, setCashfreeSyncing] = useState<string | null>(null);

  // Reviews State
  const [reviewsList, setReviewsList] = useState(REVIEWS_DATA);

  // Product CRUD actions with Firestore synchronization
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price) {
      showToast('Please complete required product fields', 'error');
      return;
    }

    try {
      const createdProduct = await createProduct(newProd);
      setIsAddProductOpen(false);
      showToast(`Added product "${createdProduct.name}" to catalog`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to create product in Firestore', 'error');
    }
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      await updateProduct(editingProduct);
      setEditingProduct(null);
      showToast(`Product "${editingProduct.name}" updated successfully`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update product in Firestore', 'error');
    }
  };

  const handleDeleteProduct = (id: string, name: string) => {
    setDeletingProductInfo({ id, name });
  };

  const confirmDeleteProduct = async () => {
    if (!deletingProductInfo || isDeletingProductLoading) return;

    setIsDeletingProductLoading(true);
    try {
      await deleteProduct(deletingProductInfo.id);
      showToast(`Product "${deletingProductInfo.name}" deleted permanently`, 'success');
      setDeletingProductInfo(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete product from database', 'error');
    } finally {
      setIsDeletingProductLoading(false);
    }
  };

  const handleToggleStock = async (id: string) => {
    try {
      await toggleProductStock(id);
      showToast('Updated product stock status', 'info');
    } catch (err: any) {
      showToast('Failed to update stock status', 'error');
    }
  };

  // Category CRUD actions
  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name || !newCat.name.trim()) {
      showToast('Please enter category name', 'error');
      return;
    }

    const trimmedName = newCat.name.trim();
    const existingIndex = categoriesList.findIndex(
      (c) => c.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (existingIndex >= 0) {
      showToast(`Category "${trimmedName}" already exists!`, 'error');
      return;
    }

    const slug = newCat.slug?.trim()
      ? newCat.slug.trim().toLowerCase().replace(/\s+/g, '-')
      : trimmedName.toLowerCase().replace(/\s+/g, '-');

    const createdCategory: CategoryItem = {
      id: 'cat-' + Date.now().toString().slice(-6),
      name: trimmedName,
      slug: slug,
      image: newCat.image?.trim() || 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=800',
      tagline: newCat.tagline?.trim() || `Royal Prime Heavyweight ${trimmedName} Collection`,
      status: newCat.status || 'Active',
      itemCount: 0,
    };

    const updated = [...categoriesList, createdCategory];
    saveCategoriesList(updated);
    setIsAddCategoryOpen(false);
    setNewCat({
      name: '',
      slug: '',
      image: '',
      tagline: '',
      status: 'Active',
    });
    showToast(`Category "${createdCategory.name}" published successfully`, 'success');
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;

    const updated = categoriesList.map((c) =>
      c.id === editingCategory.id
        ? {
            ...editingCategory,
            name: editingCategory.name.trim(),
            slug: editingCategory.slug.trim().toLowerCase().replace(/\s+/g, '-'),
          }
        : c
    );
    saveCategoriesList(updated);
    setEditingCategory(null);
    showToast(`Category "${editingCategory.name}" updated successfully`, 'success');
  };

  const handleToggleCategoryStatus = (category: CategoryItem) => {
    const newStatus: 'Active' | 'Inactive' = category.status === 'Active' ? 'Inactive' : 'Active';
    const updated = categoriesList.map((c) =>
      c.id === category.id ? { ...c, status: newStatus } : c
    );
    saveCategoriesList(updated);
    showToast(`Category "${category.name}" is now ${newStatus}`, 'info');
  };

  const handleRequestDeleteCategory = (category: CategoryItem) => {
    const count = productsList.filter(
      (p) => p.category.toLowerCase() === category.name.toLowerCase()
    ).length;
    setDeletingCategoryInfo({ category, linkedProductCount: count });
  };

  const handleConfirmDeleteCategory = () => {
    if (!deletingCategoryInfo) return;
    const targetCat = deletingCategoryInfo.category;
    const updated = categoriesList.filter((c) => c.id !== targetCat.id);
    saveCategoriesList(updated);
    showToast(`Deleted category "${targetCat.name}"`, 'info');
    setDeletingCategoryInfo(null);
  };

  // Cashfree Order Re-verification Sync (Real Server API Call)
  const handleCashfreeSync = async (orderId: string) => {
    setCashfreeSyncing(orderId);
    try {
      const res = await fetch('/api/cashfree/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (data.success && data.paymentStatus === 'PAID') {
        showToast(`Cashfree Payment Verified for #${orderId}: PAID`, 'success');
        if (selectedOrderDetails) {
          setSelectedOrderDetails({
            ...selectedOrderDetails,
            paymentStatus: 'PAID',
            status: 'Order Confirmed',
            gatewayPaymentId: data.paymentDetails?.cf_payment_id || selectedOrderDetails.gatewayPaymentId,
            transactionId: data.paymentDetails?.bank_reference || selectedOrderDetails.transactionId,
          });
        }
      } else {
        showToast(`Cashfree Status for #${orderId}: ${data.paymentStatus || 'UNPAID/PENDING'}`, 'info');
      }
    } catch (e: any) {
      showToast(`Cashfree verification error: ${e.message}`, 'error');
    } finally {
      setCashfreeSyncing(null);
    }
  };

  // Render Admin Security Verification Gate if not logged in
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[85vh] bg-[#050505] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111111] border border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] flex items-center justify-center mx-auto mb-3 shadow-xl">
              <Crown className="w-7 h-7 text-[#FFB000]" />
            </div>
            <h1 className="font-display font-extrabold text-2xl text-white uppercase tracking-wider">
              ROYAL PRIME ADMIN CONTROL
            </h1>
            <p className="text-xs text-zinc-400">
              Protected Administrator Portal &bull; Enter credentials to access store controls.
            </p>
          </div>

          {adminAuthError && (
            <div className="p-3.5 bg-red-500/10 border border-red-500/40 rounded-xl text-red-400 text-xs flex items-center gap-2.5 font-medium animate-fadeIn">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{adminAuthError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1">Admin Email</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={adminAuthEmail}
                  onChange={(e) => {
                    setAdminAuthEmail(e.target.value);
                    if (adminAuthError) setAdminAuthError(null);
                  }}
                  placeholder="admin@royalprimefashion.com"
                  className="w-full bg-[#050505] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-[#FFB000]"
                />
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1">Security Key / Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={adminAuthPassword}
                  onChange={(e) => {
                    setAdminAuthPassword(e.target.value);
                    if (adminAuthError) setAdminAuthError(null);
                  }}
                  placeholder="••••••••"
                  className="w-full bg-[#050505] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-[#FFB000]"
                />
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={adminAuthLoading}
              className="w-full py-3.5 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#FFB000]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {adminAuthLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-black" />
                  <span>VERIFYING CREDENTIALS...</span>
                </>
              ) : (
                <>
                  <span>ACCESS ADMIN DASHBOARD</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-zinc-800/80 text-center">
            <p className="text-[10px] text-zinc-500">
              Encrypted Firebase Auth Session &bull; Store Admin Protected Area
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Calculated Stats
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrdersCount = orders.filter((o) => o.status !== 'Delivered').length;
  const outOfStockCount = productsList.filter((p) => !p.inStock).length;

  // Filtered Products
  const filteredProducts = productsList.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase());
    const matchesCategory = selectedCategoryFilter === 'All' || p.category === selectedCategoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Filtered Categories
  const filteredCategories = categoriesList.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(categorySearch.toLowerCase()) ||
      c.slug.toLowerCase().includes(categorySearch.toLowerCase()) ||
      c.tagline.toLowerCase().includes(categorySearch.toLowerCase());
    const matchesStatus =
      categoryStatusFilter === 'All' || c.status === categoryStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Orders
  const pendingCancellationCount = orders.filter((o) => o.cancellationRequest?.status === 'PENDING').length;

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.id.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      o.shippingAddress.fullName.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      o.shippingAddress.email.toLowerCase().includes(orderSearchQuery.toLowerCase());
    const matchesStatus =
      orderStatusFilter === 'All'
        ? true
        : orderStatusFilter === 'Pending Cancellation'
        ? o.cancellationRequest?.status === 'PENDING'
        : o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col selection:bg-[#FFB000] selection:text-black">
      {/* Admin Top Navigation Header */}
      <header className="bg-[#080808] border-b border-zinc-800/90 sticky top-0 z-30 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#FFB000]/10 border border-[#FFB000]/40 text-[#FFB000] flex items-center justify-center font-bold">
            <Crown className="w-5 h-5 text-[#FFB000]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-sm sm:text-base text-white tracking-wider uppercase">
                ROYAL PRIME ADMIN
              </span>
              <span className="bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest">
                SUPERUSER
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 hidden sm:block">
              Connected to Firebase Firestore &bull; Realtime Sync Active
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-[#111111] border border-zinc-800 rounded-xl text-xs text-zinc-300">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-mono font-medium">{auth.currentUser?.email || user?.email || 'admin@royalprimefashion.com'}</span>
          </div>

          <button
            onClick={handleAdminLogout}
            className="px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline uppercase">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Admin Content Body */}
      <div className="flex-grow flex flex-col md:flex-row max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 gap-8">
        {/* Left Admin Sidebar Tabs */}
        <aside className="w-full md:w-64 shrink-0 space-y-2">
          <div className="bg-[#111111] border border-zinc-800/90 rounded-2xl p-3 space-y-1 shadow-xl">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'products'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Package className="w-4 h-4" />
              <div className="flex items-center justify-between w-full">
                <span>Products</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/30 font-mono">
                  {productsList.length}
                </span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'categories'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <div className="flex items-center justify-between w-full">
                <span>Categories</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/30 font-mono">
                  {categoriesList.length}
                </span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'orders'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <div className="flex items-center justify-between w-full">
                <span>Orders</span>
                {pendingOrdersCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500 text-black font-extrabold">
                    {pendingOrdersCount}
                  </span>
                )}
              </div>
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'customers'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Customers</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'reviews'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Star className="w-4 h-4" />
              <span>Reviews</span>
            </button>

            <button
              onClick={() => setActiveTab('cashfree')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === 'cashfree'
                  ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Cashfree Gateway</span>
            </button>
          </div>

          <div className="p-4 bg-[#111111] border border-zinc-800 rounded-2xl space-y-2">
            <span className="text-[10px] font-extrabold text-[#FFB000] tracking-widest uppercase block">
              STORE STATUS
            </span>
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>Catalog items:</span>
              <span className="font-bold">{productsList.length}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>Out of stock:</span>
              <span className="font-bold text-amber-400">{outOfStockCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>Sync status:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Firestore
              </span>
            </div>
          </div>
        </aside>

        {/* Right Main Dashboard Area */}
        <main className="flex-grow space-y-6 min-w-0">
          {/* TAB 1: DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Stat Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1 shadow-xl">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    TOTAL REVENUE
                  </span>
                  <p className="font-display font-extrabold text-2xl text-[#FFB000]">
                    &#8377;{totalRevenue.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Live from Firestore orders
                  </p>
                </div>

                <div className="p-5 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1 shadow-xl">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    TOTAL ORDERS
                  </span>
                  <p className="font-display font-extrabold text-2xl text-white">{orders.length}</p>
                  <p className="text-[10px] text-zinc-400">{pendingOrdersCount} pending fulfillment</p>
                </div>

                <div className="p-5 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1 shadow-xl">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    CATALOG PRODUCTS
                  </span>
                  <p className="font-display font-extrabold text-2xl text-[#FFB000]">
                    {productsList.length}
                  </p>
                  <p className="text-[10px] text-zinc-400">{outOfStockCount} out of stock</p>
                </div>

                <div className="p-5 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1 shadow-xl">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                    GATEWAY STATUS
                  </span>
                  <p className="font-display font-extrabold text-lg text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" /> Cashfree Verified
                  </p>
                  <p className="text-[10px] text-zinc-400">Production Webhook Ready</p>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="p-6 bg-[#111111] border border-zinc-800 rounded-2xl space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-extrabold text-base text-white uppercase tracking-wider">
                    RECENT STORE ORDERS
                  </h2>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-[#FFB000] hover:underline flex items-center gap-1 uppercase"
                  >
                    Manage All Orders <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Amount</th>
                        <th className="pb-3">Payment</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id} className="hover:bg-zinc-900/50 transition-colors">
                          <td className="py-3 font-mono font-bold text-white">{ord.id}</td>
                          <td className="py-3 text-zinc-300">{ord.shippingAddress.fullName}</td>
                          <td className="py-3 font-bold text-[#FFB000]">
                            &#8377;{ord.total.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                              {ord.paymentMethod}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000]">
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => {
                                setSelectedOrderDetails(ord);
                                setActiveTab('orders');
                              }}
                              className="px-2.5 py-1 bg-[#050505] hover:bg-zinc-800 text-xs font-bold text-white border border-zinc-700 rounded-lg transition-colors"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">
                    PRODUCT CATALOG MANAGEMENT
                  </h2>
                  <p className="text-xs text-zinc-400">Add, edit, or adjust pricing and stock for Royal Prime garments.</p>
                </div>

                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="px-4 py-2.5 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#FFB000]/20 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add New Product
                </button>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder="Search by product title or category..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full bg-[#111111] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#FFB000]"
                  />
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                </div>

                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="bg-[#111111] border border-zinc-800 text-xs text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#FFB000]"
                >
                  <option value="All">All Categories</option>
                  {categoriesList.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Products Table */}
              <div className="bg-[#111111] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-[#080808] text-zinc-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="p-3.5">Image</th>
                        <th className="p-3.5">Product Details</th>
                        <th className="p-3.5">Category</th>
                        <th className="p-3.5">Price / MRP</th>
                        <th className="p-3.5">Stock</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredProducts.map((prod) => (
                        <tr key={prod.id} className="hover:bg-zinc-900/50 transition-colors">
                          <td className="p-3.5">
                            <img
                              src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                              alt={prod.name}
                              className="w-12 h-14 object-cover rounded-lg border border-zinc-800 bg-black"
                            />
                          </td>
                          <td className="p-3.5">
                            <p className="font-bold text-white text-xs">{prod.name}</p>
                            <p className="text-[10px] text-zinc-500 font-mono">ID: {prod.id}</p>
                            <div className="flex gap-1.5 mt-1">
                              {prod.isTrending && (
                                <span className="text-[8px] bg-amber-500/20 text-amber-400 font-bold px-1.5 py-0.5 rounded uppercase">
                                  Trending
                                </span>
                              )}
                              {prod.isNewArrival && (
                                <span className="text-[8px] bg-blue-500/20 text-blue-400 font-bold px-1.5 py-0.5 rounded uppercase">
                                  New Drop
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3.5 font-bold text-zinc-300">{prod.category}</td>
                          <td className="p-3.5">
                            <span className="font-bold text-[#FFB000] block">&#8377;{prod.price}</span>
                            <span className="text-[10px] text-zinc-500 line-through">&#8377;{prod.mrp}</span>
                          </td>
                          <td className="p-3.5">
                            <button
                              onClick={() => handleToggleStock(prod.id)}
                              className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase transition-colors ${
                                prod.inStock
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                  : 'bg-red-500/10 text-red-400 border border-red-500/30'
                              }`}
                            >
                              {prod.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
                            </button>
                          </td>
                          <td className="p-3.5 text-right space-x-2">
                            <button
                              onClick={() => setEditingProduct(prod)}
                              className="p-2 bg-[#050505] hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white rounded-lg transition-colors"
                              title="Edit Product"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id, prod.name)}
                              disabled={deletingProductId === prod.id}
                              className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete Product"
                            >
                              {deletingProductId === prod.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CATEGORIES MANAGEMENT */}
          {activeTab === 'categories' && (
            <div className="space-y-6">
              {/* Header Banner */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 bg-[#111111] border border-zinc-800 rounded-3xl shadow-2xl">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-[#FFB000] uppercase tracking-wider mb-1">
                    <Layers className="w-4 h-4" />
                    <span>STOREFRONT TAXONOMY</span>
                  </div>
                  <h2 className="font-display font-extrabold text-2xl text-white uppercase tracking-wide">
                    CATEGORY MANAGEMENT
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Manage collection banners, set active visibility, edit titles, and organize streetwear categories.
                  </p>
                </div>

                <button
                  onClick={() => setIsAddCategoryOpen(true)}
                  className="px-5 py-3 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-lg shadow-[#FFB000]/20 transition-all flex items-center gap-2 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>ADD NEW CATEGORY</span>
                </button>
              </div>

              {/* Category Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">TOTAL CATEGORIES</span>
                  <p className="font-display font-extrabold text-2xl text-[#FFB000]">{categoriesList.length}</p>
                </div>

                <div className="p-4 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">ACTIVE STOREFRONT</span>
                  <p className="font-display font-extrabold text-2xl text-emerald-400">
                    {categoriesList.filter((c) => c.status === 'Active').length}
                  </p>
                </div>

                <div className="p-4 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">INACTIVE / HIDDEN</span>
                  <p className="font-display font-extrabold text-2xl text-zinc-500">
                    {categoriesList.filter((c) => c.status === 'Inactive').length}
                  </p>
                </div>

                <div className="p-4 bg-[#111111] border border-zinc-800 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">LINKED PRODUCTS</span>
                  <p className="font-display font-extrabold text-2xl text-white">{productsList.length}</p>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-[#111111] border border-zinc-800 rounded-2xl">
                <div className="relative w-full sm:w-80">
                  <input
                    type="text"
                    placeholder="Search category name, slug, tagline..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    className="w-full bg-[#050505] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-9 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#FFB000]"
                  />
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  {categorySearch && (
                    <button
                      onClick={() => setCategorySearch('')}
                      className="absolute right-3 top-3 text-zinc-500 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Filter className="w-4 h-4 text-[#FFB000] shrink-0" />
                  <select
                    value={categoryStatusFilter}
                    onChange={(e) => setCategoryStatusFilter(e.target.value as any)}
                    className="bg-[#050505] border border-zinc-800 text-xs font-bold text-white py-2.5 px-3 rounded-xl focus:outline-none focus:border-[#FFB000] w-full sm:w-auto"
                  >
                    <option value="All">All Categories ({categoriesList.length})</option>
                    <option value="Active">Active Only</option>
                    <option value="Inactive">Inactive Only</option>
                  </select>
                </div>
              </div>

              {/* Category Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCategories.map((cat) => {
                  const linkedCount = productsList.filter(
                    (p) => p.category.toLowerCase() === cat.name.toLowerCase()
                  ).length;

                  return (
                    <div
                      key={cat.id}
                      className="bg-[#111111] border border-zinc-800 hover:border-[#FFB000]/60 rounded-3xl overflow-hidden transition-all shadow-xl flex flex-col group"
                    >
                      {/* Banner Image Container */}
                      <div className="relative h-44 w-full bg-zinc-900 overflow-hidden">
                        <img
                          src={cat.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                          alt={cat.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-70 group-hover:opacity-90"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&q=80&w=800';
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-black/30 to-transparent" />

                        {/* Top Pills */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                          <button
                            onClick={() => handleToggleCategoryStatus(cat)}
                            title="Click to toggle status"
                            className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md transition-all flex items-center gap-1.5 border ${
                              cat.status === 'Active'
                                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                                : 'bg-red-500/20 text-red-400 border-red-500/40 hover:bg-red-500/30'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                cat.status === 'Active' ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
                              }`}
                            />
                            {cat.status}
                          </button>

                          <span className="bg-black/80 border border-zinc-700 text-zinc-300 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-md">
                            {linkedCount} {linkedCount === 1 ? 'Product' : 'Products'}
                          </span>
                        </div>
                      </div>

                      {/* Content Body */}
                      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className="font-display font-extrabold text-lg text-white uppercase group-hover:text-[#FFB000] transition-colors">
                              {cat.name}
                            </h3>
                            <span className="text-[10px] font-mono text-zinc-500 bg-[#050505] px-2 py-0.5 rounded border border-zinc-800">
                              /{cat.slug}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                            {cat.tagline || 'No custom tagline provided.'}
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2">
                          <button
                            onClick={() => handleToggleCategoryStatus(cat)}
                            className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all flex items-center gap-1.5 ${
                              cat.status === 'Active'
                                ? 'text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                                : 'text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10'
                            }`}
                          >
                            {cat.status === 'Active' ? (
                              <>
                                <ToggleRight className="w-4 h-4 text-emerald-400" />
                                <span>Set Inactive</span>
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-4 h-4 text-zinc-500" />
                                <span>Set Active</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingCategory({ ...cat })}
                              className="p-2 bg-[#050505] hover:bg-zinc-800 border border-zinc-800 hover:border-[#FFB000]/60 text-zinc-300 hover:text-[#FFB000] rounded-xl transition-all"
                              title="Edit Category"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleRequestDeleteCategory(cat)}
                              className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-xl transition-all"
                              title="Delete Category"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredCategories.length === 0 && (
                <div className="p-12 text-center bg-[#111111] border border-zinc-800 rounded-3xl space-y-3">
                  <Layers className="w-10 h-10 text-zinc-600 mx-auto" />
                  <p className="text-sm font-bold text-zinc-300">No categories found matching your search query.</p>
                  <button
                    onClick={() => {
                      setCategorySearch('');
                      setCategoryStatusFilter('All');
                    }}
                    className="text-xs font-bold text-[#FFB000] hover:underline uppercase tracking-wider"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">
                    CUSTOMER ORDERS & DISPATCH
                  </h2>
                  <p className="text-xs text-zinc-400">Track Cashfree transactions, manage cancellation requests & update delivery stages.</p>
                </div>
              </div>

              {/* Pending Cancellation Requests Top Alert Banner */}
              {pendingCancellationCount > 0 && (
                <div className="p-5 bg-amber-950/40 border border-amber-500/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30 shrink-0">
                      <AlertTriangle className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-sm text-amber-300 uppercase tracking-wider">
                        {pendingCancellationCount} PENDING CANCELLATION REQUEST(S)
                      </h3>
                      <p className="text-xs text-zinc-300 mt-0.5">
                        Customers have requested cancellation for {pendingCancellationCount} active order(s). Please review and approve or reject.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setOrderStatusFilter('Pending Cancellation')}
                    className="px-4 py-2 bg-amber-500 text-black font-extrabold text-xs uppercase rounded-xl hover:bg-amber-400 transition-all shadow-md shrink-0"
                  >
                    VIEW PENDING REQUESTS
                  </button>
                </div>
              )}

              {/* Order Filters */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <input
                    type="text"
                    placeholder="Search by Order ID, customer name or email..."
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    className="w-full bg-[#111111] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#FFB000]"
                  />
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                </div>

                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="bg-[#111111] border border-zinc-800 text-xs text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-[#FFB000]"
                >
                  <option value="All">All Order Statuses</option>
                  <option value="Pending Cancellation">⚠️ Pending Cancellation ({pendingCancellationCount})</option>
                  <option value="Order Placed">Order Placed</option>
                  <option value="Processing">Processing</option>
                  <option value="Packed">Packed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              {/* Orders Table */}
              <div className="bg-[#111111] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 bg-[#080808] text-zinc-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="p-3.5">Order ID & Date</th>
                        <th className="p-3.5">Customer</th>
                        <th className="p-3.5">Items</th>
                        <th className="p-3.5">Total & Gateway</th>
                        <th className="p-3.5">Fulfillment Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {filteredOrders.map((ord) => {
                        const isPendingCancel = ord.cancellationRequest?.status === 'PENDING';
                        const isApprovedCancel = ord.cancellationRequest?.status === 'APPROVED' || ord.status === 'Cancelled';
                        const isRejectedCancel = ord.cancellationRequest?.status === 'REJECTED';

                        return (
                          <tr key={ord.id} className="hover:bg-zinc-900/50 transition-colors">
                            <td className="p-3.5">
                              <p className="font-mono font-bold text-white text-xs">{ord.id}</p>
                              <p className="text-[10px] text-zinc-500">{formatOrderTimestamp(ord.createdAt || ord.date)}</p>
                            </td>
                            <td className="p-3.5">
                              <p className="font-bold text-zinc-200">{ord.shippingAddress.fullName}</p>
                              <p className="text-[10px] text-zinc-400">{ord.shippingAddress.phone}</p>
                              {isPendingCancel && (
                                <div className="mt-1">
                                  <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                                    CANCEL REQUESTED
                                  </span>
                                  {ord.cancellationRequest?.reason && (
                                    <p className="text-[10px] text-zinc-400 mt-0.5 italic max-w-[180px] truncate">
                                      &quot;{ord.cancellationRequest.reason}&quot;
                                    </p>
                                  )}
                                </div>
                              )}
                              {isApprovedCancel && (
                                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 block mt-1">
                                  CANCELLED
                                </span>
                              )}
                              {isRejectedCancel && (
                                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 block mt-1">
                                  CANCEL REJECTED
                                </span>
                              )}
                            </td>
                            <td className="p-3.5 font-medium text-zinc-300">
                              {ord.items.length} item(s)
                            </td>
                            <td className="p-3.5">
                              <p className="font-bold text-[#FFB000]">&#8377;{ord.total.toLocaleString('en-IN')}</p>
                              <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                                {ord.paymentMethod === 'ONLINE' ? 'CASHFREE PAID' : 'COD PENDING'}
                              </span>
                            </td>
                            <td className="p-3.5">
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                                className="bg-[#050505] border border-zinc-800 text-[11px] font-bold text-[#FFB000] px-2.5 py-1 rounded-lg focus:outline-none focus:border-[#FFB000]"
                              >
                                <option value="Order Placed">Order Placed</option>
                                <option value="Order Confirmed">Order Confirmed</option>
                                <option value="Processing">Processing</option>
                                <option value="Packed">Packed</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td className="p-3.5 text-right space-x-2">
                              {isPendingCancel ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    onClick={() => reviewOrderCancellation(ord.id, 'APPROVE')}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px] uppercase rounded-lg transition-all shadow-md"
                                  >
                                    APPROVE
                                  </button>
                                  <button
                                    onClick={() => {
                                      setRejectionModalOrder(ord);
                                      setRejectionNote('');
                                    }}
                                    className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-extrabold text-[10px] uppercase rounded-lg transition-all shadow-md"
                                  >
                                    REJECT
                                  </button>
                                </div>
                              ) : null}

                              <button
                                onClick={() => setSelectedOrderDetails(ord)}
                                className="px-3 py-1.5 bg-[#050505] hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-xs rounded-lg transition-colors inline-flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#FFB000]" /> Inspector
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">
                  REGISTERED CUSTOMER ROSTER
                </h2>
                <p className="text-xs text-zinc-400">View registered members and purchase history.</p>
              </div>

              <div className="bg-[#111111] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl p-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="pb-3">Customer Name</th>
                        <th className="pb-3">Email</th>
                        <th className="pb-3">Phone</th>
                        <th className="pb-3">City / State</th>
                        <th className="pb-3 text-right">Total Orders</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      <tr className="hover:bg-zinc-900/50">
                        <td className="py-3.5 font-bold text-white">Vikramaditya Sharma</td>
                        <td className="py-3.5 text-zinc-300">royalprimefashion.support@gmail.com</td>
                        <td className="py-3.5 font-mono text-zinc-400">+91 9382861859</td>
                        <td className="py-3.5 text-zinc-300">Mumbai, Maharashtra</td>
                        <td className="py-3.5 text-right font-bold text-[#FFB000]">2 Orders</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">
                  VERIFIED CUSTOMER REVIEWS
                </h2>
                <p className="text-xs text-zinc-400">Manage buyer testimonials and rating moderation.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviewsList.map((rev) => (
                  <div key={rev.id} className="p-5 bg-[#111111] border border-zinc-800 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[#FFB000]">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                      <span className="text-[10px] text-zinc-500">{rev.date}</span>
                    </div>

                    <p className="text-xs text-zinc-300 italic">"{rev.comment}"</p>

                    <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{rev.userName} ({rev.userCity})</p>
                        <p className="text-[10px] text-[#FFB000]">{rev.productName}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                        VERIFIED
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: CASHFREE GATEWAY */}
          {activeTab === 'cashfree' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">
                  CASHFREE PAYMENT GATEWAY INTEGRATION
                </h2>
                <p className="text-xs text-zinc-400">Secure server-side API credentials & Webhook synchronization.</p>
              </div>

              <div className="p-6 bg-[#111111] border border-zinc-800 rounded-2xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white uppercase">CASHFREE PG STATUS: PRODUCTION ACTIVE</h3>
                    <p className="text-xs text-zinc-400">Server-side Payment Verification Guard is initialized.</p>
                  </div>
                </div>

                <div className="p-4 bg-[#050505] rounded-xl border border-zinc-800/80 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Gateway Environment:</span>
                    <span className="font-mono font-bold text-emerald-400">PRODUCTION / SANDBOX READY</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">API Key Isolation:</span>
                    <span className="font-bold text-white">ISOLATED SERVER-SIDE (CASHFREE_SECRET_KEY)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Webhook Status:</span>
                    <span className="text-emerald-400 font-bold">200 OK &bull; Auto-Sync Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Product Modal */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h3 className="font-display font-extrabold text-lg text-white uppercase">ADD NEW STREETWEAR PRODUCT</h3>
              <button onClick={() => setIsAddProductOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-xs">
              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  placeholder="e.g. Royal Crest 450 GSM Hoodie"
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Category</label>
                <select
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value as CategoryName })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                >
                  {categoriesList.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Product Status</label>
                <select
                  value={newProd.status}
                  onChange={(e) => setNewProd({ ...newProd, status: e.target.value as any })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                >
                  <option value="Active">Active (Visible)</option>
                  <option value="Hidden">Hidden (Direct Link Only)</option>
                  <option value="Inactive">Inactive (Disabled)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Selling Price (&#8377;)</label>
                <input
                  type="number"
                  required
                  value={newProd.price}
                  onChange={(e) => {
                    const price = Number(e.target.value);
                    const mrp = newProd.mrp || price * 1.5;
                    const discount = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
                    setNewProd({ ...newProd, price, mrp, discount });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">MRP (&#8377;)</label>
                <input
                  type="number"
                  required
                  value={newProd.mrp}
                  onChange={(e) => {
                    const mrp = Number(e.target.value);
                    const price = newProd.price || 0;
                    const discount = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
                    setNewProd({ ...newProd, mrp, discount });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Discount (%)</label>
                <input
                  type="number"
                  value={newProd.discount}
                  onChange={(e) => setNewProd({ ...newProd, discount: Number(e.target.value) })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none bg-zinc-900/50"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  value={newProd.stockQuantity}
                  onChange={(e) => {
                    const qty = Number(e.target.value);
                    setNewProd({ ...newProd, stockQuantity: qty, inStock: qty > 0 });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Shipping Charge (&#8377;)</label>
                <input
                  type="number"
                  min="0"
                  value={newProd.shippingCharge ?? 0}
                  onChange={(e) => setNewProd({ ...newProd, shippingCharge: Math.max(0, Number(e.target.value)) })}
                  placeholder="0 for Free Shipping"
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
                <p className="text-[10px] text-zinc-500 mt-1">Set to 0 for FREE Shipping on this item.</p>
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Product Image URL</label>
                <input
                  type="url"
                  required
                  value={newProd.images?.[0] || ''}
                  onChange={(e) => setNewProd({ ...newProd, images: [e.target.value] })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-2">Available Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        const sizes = newProd.sizes || [];
                        const updated = sizes.includes(s)
                          ? sizes.filter((sz) => sz !== s)
                          : [...sizes, s];
                        setNewProd({ ...newProd, sizes: updated });
                      }}
                      className={`px-4 py-2 rounded-xl border font-bold transition-all ${
                        newProd.sizes?.includes(s)
                          ? 'bg-[#FFB000] text-black border-[#FFB000]'
                          : 'bg-[#050505] text-zinc-400 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Colors (Comma separated names)</label>
                <input
                  type="text"
                  placeholder="Black, Navy Blue, Grey"
                  value={newProd.colors?.map(c => c.name).join(', ') || ''}
                  onChange={(e) => {
                    const names = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                    const colors = names.map(n => ({ name: n, hex: '#000000' }));
                    setNewProd({ ...newProd, colors });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Description & Specifications</label>
                <textarea
                  rows={4}
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  placeholder="Detailed garment specifications, fabric details, etc..."
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 p-4 bg-[#050505] border border-zinc-800 rounded-2xl grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">Visibility Tags</h4>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={newProd.isTrending}
                        onChange={(e) => setNewProd({ ...newProd, isTrending: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Trending</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={newProd.isNewArrival}
                        onChange={(e) => setNewProd({ ...newProd, isNewArrival: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">New Drop</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={newProd.isBestSeller}
                        onChange={(e) => setNewProd({ ...newProd, isBestSeller: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Bestseller</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={newProd.isFeatured}
                        onChange={(e) => setNewProd({ ...newProd, isFeatured: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Featured</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">Options</h4>
                  <div className="flex flex-col gap-3">
                    <div>
                      <span className="text-[10px] text-zinc-500 block mb-1">Cash on Delivery</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setNewProd({ ...newProd, codAvailable: true })}
                          className={`px-3 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            newProd.codAvailable
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-transparent text-zinc-500 border-zinc-800'
                          }`}
                        >
                          COD ENABLED
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewProd({ ...newProd, codAvailable: false })}
                          className={`px-3 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            !newProd.codAvailable
                              ? 'bg-red-500/10 text-red-400 border-red-500/30'
                              : 'bg-transparent text-zinc-500 border-zinc-800'
                          }`}
                        >
                          COD DISABLED
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-4 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-[#FFB000]/10 transition-all active:scale-[0.98]"
                >
                  PUBLISH GARMENT TO CATALOG
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h3 className="font-display font-extrabold text-lg text-white uppercase">EDIT GARMENT</h3>
              <button onClick={() => setEditingProduct(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-xs">
              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Category</label>
                <select
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as CategoryName })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                >
                  {categoriesList.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Product Status</label>
                <select
                  value={editingProduct.status}
                  onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value as any })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                >
                  <option value="Active">Active (Visible)</option>
                  <option value="Hidden">Hidden (Direct Link Only)</option>
                  <option value="Inactive">Inactive (Disabled)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Selling Price (&#8377;)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.price}
                  onChange={(e) => {
                    const price = Number(e.target.value);
                    const mrp = editingProduct.mrp || price * 1.5;
                    const discount = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
                    setEditingProduct({ ...editingProduct, price, mrp, discount });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">MRP (&#8377;)</label>
                <input
                  type="number"
                  required
                  value={editingProduct.mrp}
                  onChange={(e) => {
                    const mrp = Number(e.target.value);
                    const price = editingProduct.price || 0;
                    const discount = mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
                    setEditingProduct({ ...editingProduct, mrp, discount });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Discount (%)</label>
                <input
                  type="number"
                  value={editingProduct.discount}
                  onChange={(e) => setEditingProduct({ ...editingProduct, discount: Number(e.target.value) })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none bg-zinc-900/50"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  value={editingProduct.stockQuantity}
                  onChange={(e) => {
                    const qty = Number(e.target.value);
                    setEditingProduct({ ...editingProduct, stockQuantity: qty, inStock: qty > 0 });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Shipping Charge (&#8377;)</label>
                <input
                  type="number"
                  min="0"
                  value={editingProduct.shippingCharge ?? 0}
                  onChange={(e) => setEditingProduct({ ...editingProduct, shippingCharge: Math.max(0, Number(e.target.value)) })}
                  placeholder="0 for Free Shipping"
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
                <p className="text-[10px] text-zinc-500 mt-1">Set to 0 for FREE Shipping on this item.</p>
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Product Image URL</label>
                <input
                  type="url"
                  required
                  value={editingProduct.images?.[0] || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, images: [e.target.value] })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-2">Available Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        const sizes = editingProduct.sizes || [];
                        const updated = sizes.includes(s)
                          ? sizes.filter((sz) => sz !== s)
                          : [...sizes, s];
                        setEditingProduct({ ...editingProduct, sizes: updated });
                      }}
                      className={`px-4 py-2 rounded-xl border font-bold transition-all ${
                        editingProduct.sizes?.includes(s)
                          ? 'bg-[#FFB000] text-black border-[#FFB000]'
                          : 'bg-[#050505] text-zinc-400 border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Colors (Comma separated names)</label>
                <input
                  type="text"
                  placeholder="Black, Navy Blue, Grey"
                  value={editingProduct.colors?.map(c => c.name).join(', ') || ''}
                  onChange={(e) => {
                    const names = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                    const colors = names.map(n => ({ name: n, hex: '#000000' }));
                    setEditingProduct({ ...editingProduct, colors });
                  }}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="font-bold text-zinc-300 block mb-1">Description & Specifications</label>
                <textarea
                  rows={4}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  placeholder="Detailed garment specifications, fabric details, etc..."
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 p-4 bg-[#050505] border border-zinc-800 rounded-2xl grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">Visibility Tags</h4>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={editingProduct.isTrending}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isTrending: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Trending</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={editingProduct.isNewArrival}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isNewArrival: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">New Drop</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={editingProduct.isBestSeller}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isBestSeller: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Bestseller</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={editingProduct.isFeatured}
                        onChange={(e) => setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })}
                        className="accent-[#FFB000]"
                      />
                      <span className="text-zinc-300 font-bold group-hover:text-white transition-colors">Featured</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold text-zinc-500 uppercase tracking-widest">Options</h4>
                  <div className="flex flex-col gap-3">
                    <div>
                      <span className="text-[10px] text-zinc-500 block mb-1">Cash on Delivery</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingProduct({ ...editingProduct, codAvailable: true })}
                          className={`px-3 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            editingProduct.codAvailable
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-transparent text-zinc-500 border-zinc-800'
                          }`}
                        >
                          COD ENABLED
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProduct({ ...editingProduct, codAvailable: false })}
                          className={`px-3 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                            !editingProduct.codAvailable
                              ? 'bg-red-500/10 text-red-400 border-red-500/30'
                              : 'bg-transparent text-zinc-500 border-zinc-800'
                          }`}
                        >
                          COD DISABLED
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-4 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-[#FFB000]/10 transition-all active:scale-[0.98]"
                >
                  SAVE CHANGES
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Inspection Inspector Modal */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  ORDER INSPECTOR #{selectedOrderDetails.id}
                </h3>
                <p className="text-xs text-zinc-400">Placed on {formatOrderTimestamp(selectedOrderDetails.createdAt || selectedOrderDetails.date)}</p>
              </div>
              <button onClick={() => setSelectedOrderDetails(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#FFB000] uppercase tracking-wider">Ordered Items</h4>
              {selectedOrderDetails.items.map((it, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 bg-[#050505] border border-zinc-800 rounded-xl">
                  <img src={it.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'} alt={it.productName} className="w-12 h-14 object-cover rounded-lg" />
                  <div className="flex-grow text-xs">
                    <p className="font-bold text-white">{it.productName}</p>
                    <p className="text-[10px] text-zinc-400">
                      Size: {it.size} &bull; Color: {it.color} &bull; Qty: {it.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#FFB000] text-xs">&#8377;{it.price * it.quantity}</span>
                </div>
              ))}
            </div>

            {/* Shipping Address */}
            <div className="p-4 bg-[#050505] border border-zinc-800 rounded-xl space-y-1 text-xs">
              <h4 className="font-bold text-white uppercase">Shipping Destination</h4>
              <p className="text-zinc-300">{selectedOrderDetails.shippingAddress.fullName}</p>
              <p className="text-zinc-400">{selectedOrderDetails.shippingAddress.addressLine}</p>
              <p className="text-zinc-400">
                {selectedOrderDetails.shippingAddress.city}, {selectedOrderDetails.shippingAddress.state} - {selectedOrderDetails.shippingAddress.pincode}
              </p>
              <p className="text-zinc-400">Phone: {selectedOrderDetails.shippingAddress.phone}</p>
            </div>

            {/* Cashfree Sync Panel */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                      selectedOrderDetails.paymentStatus === 'PAID'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : selectedOrderDetails.paymentStatus === 'FAILED'
                        ? 'bg-red-500/20 text-red-400 border-red-500/30'
                        : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    }`}
                  >
                    PAYMENT STATUS: {selectedOrderDetails.paymentStatus || (selectedOrderDetails.paymentMethod === 'COD' ? 'COD PENDING' : 'PAID')}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono uppercase">
                    ({selectedOrderDetails.paymentMethod})
                  </span>
                </div>
                <button
                  onClick={() => handleCashfreeSync(selectedOrderDetails.id)}
                  disabled={cashfreeSyncing === selectedOrderDetails.id}
                  className="px-3 py-1 bg-[#FFB000] text-black font-extrabold text-[10px] uppercase rounded-lg hover:bg-[#D89400] transition-all flex items-center gap-1 shadow-md"
                >
                  <RefreshCw className={`w-3 h-3 ${cashfreeSyncing === selectedOrderDetails.id ? 'animate-spin' : ''}`} />
                  {cashfreeSyncing === selectedOrderDetails.id ? 'VERIFYING...' : 'SYNC WITH CASHFREE'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-zinc-400 pt-1">
                <div>
                  Gateway: <span className="text-white font-bold">{selectedOrderDetails.paymentGateway || 'CASHFREE'}</span>
                </div>
                <div>
                  Gateway Order ID: <span className="text-amber-400 font-bold">{selectedOrderDetails.gatewayOrderId || selectedOrderDetails.id}</span>
                </div>
                <div>
                  Payment ID: <span className="text-emerald-400 font-bold">{selectedOrderDetails.gatewayPaymentId || 'N/A'}</span>
                </div>
                <div>
                  Txn Reference: <span className="text-zinc-300">{selectedOrderDetails.transactionId || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Cancellation Request Review Panel */}
            {selectedOrderDetails.cancellationRequest && (
              <div className="p-4 bg-amber-950/30 border border-amber-500/30 rounded-xl space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <h4 className="font-bold text-amber-300 uppercase tracking-wider">CANCELLATION REQUEST DETAILS</h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                      selectedOrderDetails.cancellationRequest.status === 'PENDING'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : selectedOrderDetails.cancellationRequest.status === 'APPROVED'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-red-500/20 text-red-400 border-red-500/40'
                    }`}
                  >
                    STATUS: {selectedOrderDetails.cancellationRequest.status}
                  </span>
                </div>

                <div className="space-y-1 text-zinc-300">
                  <p><span className="text-zinc-500">Customer Reason:</span> &quot;{selectedOrderDetails.cancellationRequest.reason}&quot;</p>
                  <p><span className="text-zinc-500">Requested On:</span> {new Date(selectedOrderDetails.cancellationRequest.requestedAt).toLocaleString()}</p>
                  {selectedOrderDetails.cancellationRequest.rejectionReason && (
                    <p className="text-red-300"><span className="text-zinc-500">Admin Rejection Note:</span> {selectedOrderDetails.cancellationRequest.rejectionReason}</p>
                  )}
                </div>

                {selectedOrderDetails.cancellationRequest.status === 'PENDING' && (
                  <div className="pt-2 border-t border-amber-500/20 flex items-center justify-end gap-2">
                    <button
                      onClick={async () => {
                        await reviewOrderCancellation(selectedOrderDetails.id, 'APPROVE');
                        setSelectedOrderDetails({
                          ...selectedOrderDetails,
                          status: 'Cancelled',
                          cancellationRequest: {
                            ...selectedOrderDetails.cancellationRequest!,
                            status: 'APPROVED',
                          },
                        });
                      }}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs uppercase rounded-lg transition-all shadow-md"
                    >
                      APPROVE CANCELLATION
                    </button>
                    <button
                      onClick={() => {
                        setRejectionModalOrder(selectedOrderDetails);
                        setRejectionNote('');
                      }}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase rounded-lg transition-all shadow-md"
                    >
                      REJECT CANCELLATION
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Status Stage Updater */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-zinc-300 uppercase">Update Fulfillment Stage</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(['Order Placed', 'Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'] as OrderStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => {
                        updateOrderStatus(selectedOrderDetails.id, st);
                        setSelectedOrderDetails({ ...selectedOrderDetails, status: st });
                      }}
                      className={`py-2 px-3 rounded-xl text-[10px] font-extrabold uppercase transition-all ${
                        selectedOrderDetails.status === st
                          ? 'bg-[#FFB000] text-black shadow-lg shadow-[#FFB000]/20'
                          : 'bg-[#050505] hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Category Modal */}
      {isAddCategoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">ADD NEW CATEGORY</h3>
                <p className="text-xs text-zinc-400">Expand Royal Prime fashion catalog collections</p>
              </div>
              <button
                onClick={() => setIsAddCategoryOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Category Title / Name *</label>
                <input
                  type="text"
                  required
                  value={newCat.name}
                  onChange={(e) => {
                    const nameVal = e.target.value;
                    const autoSlug = nameVal.toLowerCase().replace(/\s+/g, '-');
                    setNewCat({ ...newCat, name: nameVal, slug: autoSlug });
                  }}
                  placeholder="e.g. Sweaters or Denim Jackets"
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Category Slug URL</label>
                <input
                  type="text"
                  value={newCat.slug}
                  onChange={(e) => setNewCat({ ...newCat, slug: e.target.value })}
                  placeholder="e.g. sweaters"
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Banner Image URL</label>
                <input
                  type="url"
                  value={newCat.image}
                  onChange={(e) => setNewCat({ ...newCat, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
                {Boolean(newCat.image?.trim()) && (
                  <div className="mt-2 h-24 w-full rounded-xl overflow-hidden border border-zinc-800">
                    <img src={newCat.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tagline / Collection Description</label>
                <textarea
                  rows={2}
                  value={newCat.tagline}
                  onChange={(e) => setNewCat({ ...newCat, tagline: e.target.value })}
                  placeholder="e.g. Heavyweight Knitwear & Premium Street Sweaters"
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Visibility Status</label>
                <select
                  value={newCat.status}
                  onChange={(e) => setNewCat({ ...newCat, status: e.target.value as 'Active' | 'Inactive' })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                >
                  <option value="Active">Active (Visible on Customer Storefront)</option>
                  <option value="Inactive">Inactive (Hidden from Customer Nav)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#FFB000]/20 transition-all flex items-center justify-center gap-2"
              >
                <FolderPlus className="w-4 h-4" />
                <span>PUBLISH NEW CATEGORY</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">EDIT CATEGORY</h3>
                <p className="text-xs text-zinc-400">Update details for {editingCategory.name}</p>
              </div>
              <button
                onClick={() => setEditingCategory(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">Category Title / Name *</label>
                <input
                  type="text"
                  required
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Category Slug URL</label>
                <input
                  type="text"
                  value={editingCategory.slug}
                  onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Banner Image URL</label>
                <input
                  type="url"
                  value={editingCategory.image}
                  onChange={(e) => setEditingCategory({ ...editingCategory, image: e.target.value })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
                {Boolean(editingCategory.image?.trim()) && (
                  <div className="mt-2 h-24 w-full rounded-xl overflow-hidden border border-zinc-800">
                    <img src={editingCategory.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Tagline / Description</label>
                <textarea
                  rows={2}
                  value={editingCategory.tagline}
                  onChange={(e) => setEditingCategory({ ...editingCategory, tagline: e.target.value })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 block mb-1">Visibility Status</label>
                <select
                  value={editingCategory.status}
                  onChange={(e) => setEditingCategory({ ...editingCategory, status: e.target.value as 'Active' | 'Inactive' })}
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                >
                  <option value="Active">Active (Visible on Customer Storefront)</option>
                  <option value="Inactive">Inactive (Hidden from Customer Nav)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#FFB000]/20 transition-all"
              >
                SAVE CATEGORY CHANGES
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Warning Confirmation Dialog Modal */}
      {deletingProductInfo && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  CONFIRM PRODUCT DELETION
                </h3>
                <p className="text-xs text-zinc-400">Product: "{deletingProductInfo.name}"</p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Are you sure you want to delete this product? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
              <button
                type="button"
                disabled={isDeletingProductLoading}
                onClick={() => setDeletingProductInfo(null)}
                className="px-4 py-2.5 bg-[#050505] hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-xl transition-all disabled:opacity-50"
              >
                CANCEL
              </button>
              <button
                type="button"
                disabled={isDeletingProductLoading}
                onClick={confirmDeleteProduct}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs uppercase rounded-xl shadow-lg shadow-red-600/20 transition-all disabled:opacity-50"
              >
                {isDeletingProductLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>DELETING...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>DELETE PRODUCT</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Warning Confirmation Dialog Modal */}
      {deletingCategoryInfo && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  CONFIRM CATEGORY DELETION
                </h3>
                <p className="text-xs text-zinc-400">Category: "{deletingCategoryInfo.category.name}"</p>
              </div>
            </div>

            {deletingCategoryInfo.linkedProductCount > 0 ? (
              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl space-y-2 text-xs text-amber-200">
                <div className="flex items-center gap-2 font-extrabold text-amber-400 uppercase">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>WARNING: LINKED PRODUCTS DETECTED</span>
                </div>
                <p>
                  There are currently <strong className="text-white">{deletingCategoryInfo.linkedProductCount} product(s)</strong> assigned to the category <strong className="text-white">"{deletingCategoryInfo.category.name}"</strong> in your store catalog.
                </p>
                <p className="text-[11px] text-amber-300/80">
                  Deleting this category will remove the category filter tab from the storefront. The existing products will remain in your catalog but won't be linked to this category tab anymore.
                </p>
              </div>
            ) : (
              <p className="text-xs text-zinc-300 leading-relaxed">
                Are you sure you want to permanently delete category <strong className="text-white">"{deletingCategoryInfo.category.name}"</strong>? This action cannot be undone.
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setDeletingCategoryInfo(null)}
                className="px-4 py-2.5 bg-[#050505] hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCategory}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase rounded-xl shadow-lg shadow-red-600/20 transition-all flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>CONFIRM DELETION</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Note Modal */}
      {rejectionModalOrder && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-zinc-800 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  REJECT CANCELLATION REQUEST
                </h3>
                <p className="text-xs text-zinc-400">Order #{rejectionModalOrder.id}</p>
              </div>
              <button
                onClick={() => setRejectionModalOrder(null)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300 block mb-1">
                  Rejection Reason / Note (Optional)
                </label>
                <textarea
                  rows={3}
                  value={rejectionNote}
                  onChange={(e) => setRejectionNote(e.target.value)}
                  placeholder="e.g. Order has already been prepared and handed over to logistics partner."
                  className="w-full bg-[#050505] border border-zinc-800 text-white p-3 rounded-xl focus:border-[#FFB000] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setRejectionModalOrder(null)}
                  className="px-4 py-2.5 bg-[#050505] hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await reviewOrderCancellation(rejectionModalOrder.id, 'REJECT', rejectionNote);
                    if (selectedOrderDetails?.id === rejectionModalOrder.id) {
                      setSelectedOrderDetails({
                        ...selectedOrderDetails,
                        cancellationRequest: {
                          ...selectedOrderDetails.cancellationRequest!,
                          status: 'REJECTED',
                          rejectionReason: rejectionNote,
                        },
                      });
                    }
                    setRejectionModalOrder(null);
                  }}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase rounded-xl shadow-lg shadow-red-600/20 transition-all flex items-center gap-1.5"
                >
                  CONFIRM REJECTION
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
