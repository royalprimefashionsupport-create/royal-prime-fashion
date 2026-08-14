import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShoppingBag,
  XCircle,
  AlertCircle,
  Key,
  RefreshCw,
  X,
  ExternalLink,
  Globe,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { Order, OrderItem } from '../types';
import { openCashfreeCheckout } from '../lib/cashfree';

export const CheckoutPage: React.FC = () => {
  const { cart, subtotal, shippingFee, discountAmount, totalAmount, clearCart } = useCart();
  const { user, isLoggedIn, addOrder, getOrderById } = useAuth();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto text-amber-400 shadow-xl shadow-amber-500/10">
          <Lock className="w-10 h-10" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-2xl text-white uppercase tracking-wider mb-2">
            MEMBER CHECKOUT REQUIRED
          </h1>
          <p className="text-zinc-400 text-xs max-w-sm mx-auto leading-relaxed">
            Please sign in to your Royal Prime account to proceed with secure payment and order confirmation.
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

  const [formData, setFormData] = useState({
    fullName: user?.addresses[0]?.fullName || user?.name || '',
    mobile: user?.phone || '',
    email: user?.email || '',
    address: user?.addresses[0]?.addressLine || '',
    city: user?.addresses[0]?.city || '',
    state: user?.addresses[0]?.state || '',
    pincode: user?.addresses[0]?.pincode || '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE'>('ONLINE');
  const isCodAvailable = cart.every(item => item.product.codAvailable);

  // If COD becomes unavailable while selected, switch to ONLINE
  useEffect(() => {
    if (!isCodAvailable && paymentMethod === 'COD') {
      setPaymentMethod('ONLINE');
    }
  }, [isCodAvailable, paymentMethod]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cashfree payment return verification state
  const [isVerifyingReturn, setIsVerifyingReturn] = useState(false);
  const [paymentResult, setPaymentResult] = useState<'PAID' | 'FAILED' | 'CANCELLED' | null>(null);
  const [verifiedOrderDetails, setVerifiedOrderDetails] = useState<Order | null>(null);

  // Missing credentials dialog
  const [missingCredsInfo, setMissingCredsInfo] = useState<{ open: boolean; totalAmount: number } | null>(null);

  // Domain Whitelist Guidance modal state
  const [domainWhitelistInfo, setDomainWhitelistInfo] = useState<{
    open: boolean;
    domain: string;
    errorMsg?: string;
  } | null>(null);

  // Check URL parameters for Cashfree redirect return
  useEffect(() => {
    const hash = window.location.hash;
    const queryString = hash.includes('?') ? hash.split('?')[1] : window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const returnOrderId = urlParams.get('order_id');
    const returnPaymentStatus = urlParams.get('payment_status');

    if (returnOrderId) {
      verifyCashfreeReturnOrder(returnOrderId, returnPaymentStatus);
    }
  }, []);

  const verifyCashfreeReturnOrder = async (orderId: string, statusHint: string | null) => {
    setIsVerifyingReturn(true);
    try {
      const res = await fetch('/api/cashfree/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();

      if (data.success && data.paymentStatus === 'PAID') {
        const orderData: Order = data.order || {
          id: orderId,
          date: new Date().toISOString().split('T')[0],
          items: [],
          subtotal: 0,
          shippingFee: 0,
          discount: 0,
          total: data.paidAmount || 0,
          shippingAddress: {
            fullName: formData.fullName || 'Customer',
            phone: formData.mobile || '',
            email: formData.email || '',
            addressLine: formData.address || '',
            city: formData.city || '',
            state: formData.state || '',
            pincode: formData.pincode || '',
          },
          paymentMethod: 'ONLINE',
          paymentStatus: 'PAID',
          paymentGateway: 'CASHFREE',
          gatewayOrderId: orderId,
          gatewayPaymentId: data.paymentDetails?.cf_payment_id || `CF-${Date.now()}`,
          transactionId: data.paymentDetails?.bank_reference || orderId,
          paidAmount: data.paidAmount || 0,
          status: 'Order Confirmed',
        };

        setVerifiedOrderDetails(orderData);
        setPaymentResult('PAID');
        addOrder(orderData);
        clearCart();
        showToast(`Payment Verified! Order #${orderId} Confirmed`, 'success');
      } else {
        const failedStatus = data.paymentStatus === 'CANCELLED' ? 'CANCELLED' : 'FAILED';
        setPaymentResult(failedStatus);
        setVerifiedOrderDetails(data.order || null);
        showToast(`Cashfree Payment ${failedStatus}. Please try again.`, 'error');
      }
    } catch (err) {
      console.error('Return verification error:', err);
      if (statusHint === 'PAID') {
        setPaymentResult('PAID');
      } else {
        setPaymentResult('FAILED');
      }
    } finally {
      setIsVerifyingReturn(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'mobile') {
      const sanitized = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, mobile: sanitized }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.mobile || !formData.address || !formData.city || !formData.pincode) {
      showToast('Please complete all required shipping address fields', 'error');
      return;
    }

    if (formData.mobile.length !== 10 || !/^[6-9]\d{9}$/.test(formData.mobile)) {
      showToast('Please enter a valid 10-digit Indian mobile number for delivery updates.', 'error');
      return;
    }

    if (cart.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }

    setIsSubmitting(true);

    // 1. CASH ON DELIVERY (COD) FLOW
    if (paymentMethod === 'COD') {
      const orderId = `RPF-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

      const orderItems: OrderItem[] = cart.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        category: item.product.category,
        image: item.product.images[0],
        size: item.selectedSize,
        color: item.selectedColor,
        price: item.product.price,
        quantity: item.quantity,
      }));

      const newCodOrder: Order = {
        id: orderId,
        date: new Date().toISOString().split('T')[0],
        items: orderItems,
        subtotal,
        shippingFee,
        discount: discountAmount,
        total: totalAmount,
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.mobile,
          email: formData.email,
          addressLine: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        paymentMethod: 'COD',
        paymentStatus: 'PENDING',
        status: 'Order Placed',
        trackingNumber: `RPX-IN-${Math.floor(100000 + Math.random() * 900000)}`,
        estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      };

      addOrder(newCodOrder);
      clearCart();
      setIsSubmitting(false);

      showToast(`COD Order #${orderId} Placed Successfully!`, 'success');
      navigateTo('order-details', { orderId });
      return;
    }

    // 2. CASHFREE ONLINE PAYMENT GATEWAY FLOW
    try {
      showToast('Connecting to Cashfree Secure Payment Gateway...', 'info');

      const payload = {
        items: cart.map((item) => ({
          productId: item.product.id,
          price: item.product.price,
          shippingCharge: Number(item.product.shippingCharge) || 0,
          quantity: item.quantity,
          size: item.selectedSize,
          color: item.selectedColor,
        })),
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.mobile,
          email: formData.email,
          addressLine: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        customerInfo: {
          id: user?.id,
          email: formData.email || user?.email,
          fullName: formData.fullName,
          mobile: formData.mobile,
        },
      };

      const response = await fetch('/api/cashfree/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.missingCredentials || data.authFailed) {
        setIsSubmitting(false);
        setMissingCredsInfo({ open: true, totalAmount: data.totalAmount || totalAmount });
        if (data.authFailed) {
          showToast('Cashfree authentication failed. Please verify API keys in environment variables.', 'error');
        }
        return;
      }

      if (!response.ok || !data.success || !data.paymentSessionId) {
        setIsSubmitting(false);
        showToast(data.error || 'Failed to initialize Cashfree payment session', 'error');
        return;
      }

      // Open Cashfree Checkout via JS SDK v3
      try {
        await openCashfreeCheckout(data.paymentSessionId, data.cfEnvironment || 'sandbox');
      } catch (sdkErr: any) {
        console.error('Cashfree SDK Launch Notice:', sdkErr);
        setIsSubmitting(false);
        setDomainWhitelistInfo({
          open: true,
          domain: window.location.origin,
          errorMsg: sdkErr.message || 'Domain whitelisting required in Cashfree Merchant Dashboard',
        });
      }
    } catch (err: any) {
      console.error('Cashfree Launch Error:', err);
      setIsSubmitting(false);
      showToast(err.message || 'Error launching Cashfree payment gateway', 'error');
    }
  };

  // RENDER: Verifying Payment Return Loader
  if (isVerifyingReturn) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-400">
          <RefreshCw className="w-8 h-8 animate-spin" />
        </div>
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-xl text-white uppercase tracking-wider">
            VERIFYING CASHFREE TRANSACTION
          </h2>
          <p className="text-xs text-zinc-400">
            Please wait while our server verifies your payment authenticity with Cashfree Payment Gateway...
          </p>
        </div>
      </div>
    );
  }

  // RENDER: Verified ORDER SUCCESSFUL Screen
  if (paymentResult === 'PAID' && verifiedOrderDetails) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="bg-zinc-900 border-2 border-emerald-500/40 rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Success Banner */}
          <div className="text-center space-y-3">
            <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full inline-block">
              SERVER VERIFIED &bull; CASHFREE ONLINE PAYMENT
            </span>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              ORDER SUCCESSFUL
            </h1>
            <p className="text-xs text-zinc-300 max-w-md mx-auto">
              Thank you for shopping with Royal Prime Fashion. Your payment has been verified and your order is confirmed.
            </p>
          </div>

          {/* Transaction Metadata Grid */}
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="font-bold text-zinc-400 uppercase">Order ID</span>
              <span className="font-mono font-extrabold text-amber-400 text-sm">{verifiedOrderDetails.id}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-zinc-500 text-[10px] uppercase block font-bold">Total Amount</span>
                <span className="font-display font-extrabold text-lg text-white">
                  &#8377;{verifiedOrderDetails.total.toLocaleString('en-IN')}
                </span>
              </div>

              <div>
                <span className="text-zinc-500 text-[10px] uppercase block font-bold">Payment Method</span>
                <span className="font-bold text-emerald-400 uppercase flex items-center gap-1.5 mt-0.5">
                  <CreditCard className="w-4 h-4" /> Cashfree Online (UPI/Cards)
                </span>
              </div>

              {verifiedOrderDetails.gatewayPaymentId && (
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase block font-bold">Cashfree Payment ID</span>
                  <span className="font-mono font-bold text-zinc-200">{verifiedOrderDetails.gatewayPaymentId}</span>
                </div>
              )}

              {verifiedOrderDetails.transactionId && (
                <div>
                  <span className="text-zinc-500 text-[10px] uppercase block font-bold">Bank / UTR Reference</span>
                  <span className="font-mono text-zinc-300">{verifiedOrderDetails.transactionId}</span>
                </div>
              )}

              <div>
                <span className="text-zinc-500 text-[10px] uppercase block font-bold">Payment Status</span>
                <span className="font-extrabold text-emerald-400 uppercase">PAID</span>
              </div>

              <div>
                <span className="text-zinc-500 text-[10px] uppercase block font-bold">Order Status</span>
                <span className="font-extrabold text-amber-400 uppercase">{verifiedOrderDetails.status || 'Order Placed'}</span>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          {verifiedOrderDetails.shippingAddress && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-2 text-xs">
              <span className="font-bold text-amber-400 uppercase text-[10px] tracking-wider block">
                DELIVERY INFORMATION
              </span>
              <p className="font-bold text-white">{verifiedOrderDetails.shippingAddress.fullName}</p>
              <p className="text-zinc-300">{verifiedOrderDetails.shippingAddress.addressLine}</p>
              <p className="text-zinc-400">
                {verifiedOrderDetails.shippingAddress.city}, {verifiedOrderDetails.shippingAddress.state} - {verifiedOrderDetails.shippingAddress.pincode}
              </p>
              <p className="text-zinc-400">Phone: {verifiedOrderDetails.shippingAddress.phone}</p>
            </div>
          )}

          {/* Ordered Products List */}
          {verifiedOrderDetails.items && verifiedOrderDetails.items.length > 0 && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3 text-xs">
              <span className="font-bold text-amber-400 uppercase text-[10px] tracking-wider block">
                ORDERED PRODUCTS ({verifiedOrderDetails.items.length})
              </span>
              <div className="space-y-2">
                {verifiedOrderDetails.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/80">
                    <div className="flex items-center gap-3">
                      <img src={item.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'} alt={item.productName} className="w-10 h-12 object-cover rounded-lg bg-black shrink-0" />
                      <div>
                        <p className="font-bold text-white text-xs">{item.productName}</p>
                        <p className="text-[10px] text-zinc-400">Size: {item.size} | Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-amber-400 text-xs">&#8377;{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="py-4 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" /> GO TO HOME
            </button>
            <button
              type="button"
              onClick={() => navigateTo('orders')}
              className="py-4 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4" /> TRACK MY ORDER
            </button>
            <button
              type="button"
              onClick={() => {
                setPaymentResult(null);
                navigateTo('shop');
              }}
              className="sm:col-span-2 py-4 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-white font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all border border-zinc-800/50 flex items-center justify-center gap-2"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      </div>
    );
  }

  // RENDER: PAYMENT FAILED / CANCELLED Screen
  if (paymentResult === 'FAILED' || paymentResult === 'CANCELLED') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 space-y-6">
        <div className="bg-zinc-900 border-2 border-red-500/30 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="font-display font-black text-2xl text-white uppercase tracking-tight">
              {paymentResult === 'CANCELLED' ? 'PAYMENT CANCELLED' : 'PAYMENT FAILED'}
            </h2>
            <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
              {paymentResult === 'CANCELLED'
                ? 'You cancelled the payment transaction. No money was deducted from your account.'
                : 'The Cashfree payment gateway was unable to process your transaction. Please verify your payment details and try again.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setPaymentResult(null);
                setIsSubmitting(false);
              }}
              className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg transition-all"
            >
              TRY AGAIN WITH CASHFREE
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod('COD');
                setPaymentResult(null);
                setIsSubmitting(false);
              }}
              className="px-6 py-3.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all"
            >
              SWITCH TO CASH ON DELIVERY
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty Cart fallback
  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <ShoppingBag className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="font-display font-bold text-xl text-white uppercase">Your cart is empty</h2>
        <p className="text-xs text-zinc-400">Add products to your cart before proceeding to checkout.</p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-3 bg-amber-500 text-black font-bold text-xs uppercase rounded-xl"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-zinc-800">
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-tight">
          EXPRESS CHECKOUT
        </h1>
        <p className="text-xs text-zinc-400 mt-1 flex items-center gap-1">
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          Server-Verified Pan-India Doorstep Delivery
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Shipping & Customer Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-4">
            <h3 className="font-display font-extrabold text-sm text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-black font-bold text-xs flex items-center justify-center">
                1
              </span>
              Shipping & Delivery Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="e.g. Vikramaditya Sharma"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">Mobile Number (Delivery SMS) *</label>
                <input
                  type="tel"
                  name="mobile"
                  inputMode="numeric"
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  required
                  value={formData.mobile}
                  onChange={handleInputChange}
                  placeholder="9876543210"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-zinc-300 block mb-1">Email Address (Invoicing & Receipt)</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="royalprimefashion.support@gmail.com"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-zinc-300 block mb-1">Full Delivery Address *</label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Flat/House No., Building, Street Name, Landmark"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">City *</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="e.g. Mumbai"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">State *</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleInputChange}
                  placeholder="e.g. Maharashtra"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">PIN Code *</label>
                <input
                  type="text"
                  name="pincode"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={handleInputChange}
                  placeholder="400050"
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-3 rounded-xl focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Options */}
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-sm text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-black font-bold text-xs flex items-center justify-center">
                  2
                </span>
                Payment Options
              </h3>
              <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> CASHFREE VERIFIED
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Online Payment Option */}
              <div
                onClick={() => setPaymentMethod('ONLINE')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                  paymentMethod === 'ONLINE'
                    ? 'bg-amber-500/10 border-amber-400 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                }`}
              >
                <CreditCard className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-white uppercase flex items-center gap-1.5">
                    <span>ONLINE PAYMENT</span>
                    <span className="text-[9px] bg-amber-500 text-black font-black px-1.5 py-0.5 rounded uppercase">
                      UPI / CARDS
                    </span>
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                    Instant payment via GPay, PhonePe, Paytm, Cards & NetBanking through Cashfree Gateway.
                  </p>
                </div>
              </div>

              {/* Cash on Delivery Option */}
              <div
                onClick={() => {
                  if (isCodAvailable) {
                    setPaymentMethod('COD');
                  } else {
                    showToast('Cash on Delivery is not available for one or more items in your cart.', 'error');
                  }
                }}
                className={`p-4 rounded-2xl border-2 transition-all flex items-start gap-3 ${
                  !isCodAvailable 
                    ? 'opacity-50 grayscale cursor-not-allowed bg-zinc-950 border-zinc-900'
                    : paymentMethod === 'COD'
                    ? 'bg-amber-500/10 border-amber-400 text-white cursor-pointer'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700 cursor-pointer'
                }`}
              >
                <Banknote className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs text-white uppercase">CASH ON DELIVERY (COD)</h4>
                    {!isCodAvailable && (
                      <span className="text-[8px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded border border-red-500/30 font-bold uppercase">
                        NOT AVAILABLE
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                    {isCodAvailable 
                      ? 'Pay in cash or UPI directly to the courier executive upon doorstep delivery.'
                      : 'One or more items in your cart do not support Cash on Delivery.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-6">
          <div className="p-6 bg-zinc-900/90 border border-zinc-800 rounded-3xl space-y-4">
            <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider pb-3 border-b border-zinc-800">
              ORDER REVIEW ({cart.length} ITEMS)
            </h3>

            {/* Items List */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs">
                  <img
                    src={item.product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                    alt=""
                    className="w-12 h-14 object-cover rounded-lg bg-black border border-zinc-800"
                  />
                  <div className="flex-grow">
                    <p className="font-bold text-white line-clamp-1">{item.product.name}</p>
                    <p className="text-[10px] text-zinc-400">
                      Size: {item.selectedSize} &bull; Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-white shrink-0">
                    &#8377;{(item.product.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="pt-3 border-t border-zinc-800 space-y-2 text-xs text-zinc-300">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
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
                  <span>Discount Applied</span>
                  <span>-&#8377;{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="pt-3 border-t border-zinc-800 flex justify-between items-baseline">
                <span className="font-display font-bold text-sm text-white uppercase">Total Payable</span>
                <span className="font-display font-extrabold text-2xl text-amber-400">
                  &#8377;{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-black" />
                  <span>Connecting Cashfree...</span>
                </>
              ) : (
                <>
                  <span>
                    {paymentMethod === 'ONLINE' ? 'Pay Online' : 'Confirm COD Order'} (₹
                    {totalAmount.toLocaleString('en-IN')})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-2 text-[10px] text-zinc-500 text-center space-y-1">
              <p className="flex items-center justify-center gap-1">
                <Truck className="w-3.5 h-3.5 text-amber-400" />
                Estimated Delivery: 2 to 4 Days
              </p>
              <p>7-Day Easy Doorstep Exchanges & Returns</p>
            </div>
          </div>
        </div>
      </form>

      {/* MISSING CREDENTIALS MODAL */}
      {missingCredsInfo?.open && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setMissingCredsInfo(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Key className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  CASHFREE API KEYS REQUIRED
                </h3>
                <p className="text-xs text-amber-400 font-bold">Order Amount Verified: ₹{missingCredsInfo.totalAmount.toLocaleString('en-IN')}</p>
              </div>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-3 text-xs text-zinc-300">
              <p>
                The backend code and server API endpoints for Cashfree Payment Gateway are fully integrated and ready.
              </p>
              <p>
                To initiate live payment gateway checkout sessions, configure your Cashfree API keys in <code className="text-amber-400 bg-black px-1.5 py-0.5 rounded font-mono">.env</code> or environment variables:
              </p>
              <div className="bg-black p-3 rounded-xl font-mono text-[11px] text-amber-400 border border-zinc-800 space-y-1">
                <div>CASHFREE_APP_ID="your_cashfree_app_id"</div>
                <div>CASHFREE_SECRET_KEY="your_cashfree_secret_key"</div>
                <div>CASHFREE_ENVIRONMENT="sandbox"</div>
              </div>
              <p className="text-[11px] text-zinc-400">
                You can obtain these keys from your <strong className="text-white">Cashfree Merchant Dashboard &gt; Payment Gateway &gt; API Keys</strong>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setMissingCredsInfo(null);
                  setPaymentMethod('COD');
                }}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                PAY VIA CASH ON DELIVERY (COD)
              </button>
              <button
                type="button"
                onClick={() => setMissingCredsInfo(null)}
                className="px-4 py-3 bg-zinc-950 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-xl hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DOMAIN WHITELIST GUIDANCE MODAL */}
      {domainWhitelistInfo?.open && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setDomainWhitelistInfo(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg text-white uppercase">
                  CASHFREE DOMAIN WHITELISTING REQUIRED
                </h3>
                <p className="text-xs text-amber-400 font-bold">Web SDK v3 Origin Security Policy</p>
              </div>
            </div>

            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl space-y-3 text-xs text-zinc-300">
              <p>
                Cashfree Web SDK v3 enforces origin domain whitelisting. To allow seamless checkout on this domain, add your URL in Cashfree Merchant Dashboard:
              </p>
              <div className="bg-black p-3 rounded-xl font-mono text-[11px] text-amber-400 border border-zinc-800 break-all space-y-1">
                <div className="font-bold text-zinc-400 text-[10px] uppercase">Domain to Whitelist:</div>
                <div className="text-white font-semibold">{domainWhitelistInfo.domain}</div>
              </div>
              <div className="space-y-1 text-[11px] text-zinc-400">
                <p className="font-bold text-white">How to Whitelist in Cashfree Dashboard:</p>
                <ol className="list-decimal list-inside space-y-1 pl-1">
                  <li>Log into <a href="https://merchant.cashfree.com" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline inline-flex items-center gap-0.5">Cashfree Merchant Dashboard <ExternalLink className="w-3 h-3" /></a></li>
                  <li>Go to <strong>Developers &gt; Whitelisted Domains</strong> (or Settings &gt; Whitelist Domain)</li>
                  <li>Add <span className="text-amber-400 font-mono">{domainWhitelistInfo.domain}</span> and save.</li>
                </ol>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDomainWhitelistInfo(null);
                  setPaymentMethod('COD');
                }}
                className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                PAY VIA CASH ON DELIVERY (COD)
              </button>
              <button
                type="button"
                onClick={() => setDomainWhitelistInfo(null)}
                className="px-4 py-3 bg-zinc-950 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-xl hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
