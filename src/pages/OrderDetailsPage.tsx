import React, { useState, useEffect } from 'react';
import {
  Package,
  MapPin,
  CreditCard,
  ChevronLeft,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  XCircle,
  AlertTriangle,
  Clock,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { formatOrderTimestamp } from '../lib/dateUtils';
import { OrderTracker } from '../components/product/OrderTracker';
import { Order } from '../types';

export const OrderDetailsPage: React.FC = () => {
  const { params, navigateTo } = useNavigation();
  const { getOrderById, fetchOrderById, orders, requestOrderCancellation } = useAuth();
  const { clearCart } = useCart();
  const { showToast } = useToast();

  const targetOrderId = params.orderId || orders[0]?.id;
  const [activeOrder, setActiveOrder] = useState<Order | undefined>(() =>
    targetOrderId ? getOrderById(targetOrderId) : orders[0]
  );
  const [isVerifying, setIsVerifying] = useState<boolean>(!activeOrder && !!targetOrderId);

  // Cancellation Modal state
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [cancelReason, setCancelReason] = useState<string>('Ordered by mistake');
  const [customReason, setCustomReason] = useState<string>('');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    async function loadOrder() {
      if (!targetOrderId) return;

      const localOrder = getOrderById(targetOrderId);
      if (localOrder && localOrder.paymentStatus === 'PAID') {
        if (isMounted) {
          setActiveOrder(localOrder);
          setIsVerifying(false);
        }
        return;
      }

      if (isMounted) setIsVerifying(true);
      const fetched = await fetchOrderById(targetOrderId);
      if (isMounted) {
        if (fetched) {
          setActiveOrder(fetched);
          if (fetched.paymentStatus === 'PAID') {
            clearCart();
          }
        } else if (localOrder) {
          setActiveOrder(localOrder);
        }
        setIsVerifying(false);
      }
    }

    loadOrder();

    return () => {
      isMounted = false;
    };
  }, [targetOrderId]);

  // Check URL query parameters for return hints
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('payment_status=PAID') || hash.includes('paid=true')) {
      showToast('Payment confirmed! Order placed successfully.', 'success');
      clearCart();
    }
  }, []);

  const order = activeOrder || (targetOrderId ? getOrderById(targetOrderId) : orders[0]);

  if (isVerifying && !order) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <RefreshCw className="w-10 h-10 text-amber-400 animate-spin mx-auto" />
        <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
          VERIFYING PAYMENT & ORDER DETAILS...
        </h2>
        <p className="text-xs text-zinc-400">
          Connecting to server to confirm your Cashfree transaction and prepare order tracking.
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <Package className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="font-display font-bold text-xl text-white uppercase">ORDER NOT FOUND</h2>
        <p className="text-xs text-zinc-400">The order details requested could not be found.</p>
        <button
          type="button"
          onClick={() => navigateTo('orders')}
          className="px-6 py-3 bg-amber-500 text-black font-bold text-xs uppercase rounded-xl"
        >
          View All Orders
        </button>
      </div>
    );
  }

  const isPaidOnline = order.paymentStatus === 'PAID' || order.paymentMethod === 'ONLINE' || order.paymentGateway === 'CASHFREE';
  const nonEligibleStages = ['Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  const isEligibleForCancellation = !nonEligibleStages.includes(order.status) && !order.cancellationRequest;

  const handleCancelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = cancelReason === 'Other' ? customReason.trim() : cancelReason;
    if (!finalReason) {
      showToast('Please specify a cancellation reason', 'error');
      return;
    }
    setIsSubmittingCancel(true);
    try {
      const res = await requestOrderCancellation(order.id, finalReason);
      if (res.success && res.order) {
        setActiveOrder(res.order);
        setShowCancelModal(false);
      }
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Button & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigateTo('orders')}
          className="text-xs font-bold text-zinc-400 hover:text-white flex items-center gap-1.5 transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-amber-400" /> Back to My Orders
        </button>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-zinc-400">
            Order ID: <strong className="text-amber-400 font-bold">{order.id}</strong>
          </span>

          {isEligibleForCancellation && (
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="px-3.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/40 text-red-400 hover:text-red-300 text-xs font-bold uppercase rounded-xl transition-all flex items-center gap-1.5 shadow-md"
            >
              <XCircle className="w-3.5 h-3.5" /> CANCEL ORDER
            </button>
          )}
        </div>
      </div>

      {/* CANCELLATION REQUEST STATUS BANNERS */}
      {order.cancellationRequest?.status === 'PENDING' && (
        <div className="p-6 bg-amber-950/40 border border-amber-500/40 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30 shrink-0 mt-0.5">
              <Clock className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-extrabold text-base text-amber-300 uppercase tracking-wider">
                  CANCELLATION REQUEST SUBMITTED
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  PENDING ADMIN APPROVAL
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1">
                Your request to cancel Order <strong>#{order.id}</strong> was submitted on{' '}
                {formatOrderTimestamp(order.cancellationRequest.requestedAt)}. It is waiting for Admin approval.
              </p>
              {order.cancellationRequest.reason && (
                <p className="text-[11px] text-zinc-400 mt-1 bg-black/40 p-2 rounded-xl border border-amber-500/20">
                  Reason: &quot;{order.cancellationRequest.reason}&quot;
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {order.cancellationRequest?.status === 'APPROVED' || order.status === 'Cancelled' ? (
        <div className="p-6 bg-red-950/40 border border-red-500/40 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-500/20 text-red-400 rounded-2xl border border-red-500/30 shrink-0">
              <XCircle className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-extrabold text-base text-red-300 uppercase tracking-wider">
                  ORDER CANCELLED
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                  CANCELLED
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1">
                This order has been cancelled. Any payments made online will be refunded to the original payment source.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {order.cancellationRequest?.status === 'REJECTED' && (
        <div className="p-6 bg-rose-950/30 border border-rose-500/40 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-rose-500/20 text-rose-400 rounded-2xl border border-rose-500/30 shrink-0 mt-0.5">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-extrabold text-base text-rose-300 uppercase tracking-wider">
                  CANCELLATION REQUEST REJECTED
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  ADMIN REJECTED
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1">
                Store administration reviewed your cancellation request and rejected it because the order is already in active preparation or dispatch. Your order will proceed as scheduled.
              </p>
              {order.cancellationRequest.rejectionReason && (
                <p className="text-[11px] text-zinc-400 mt-1 bg-black/40 p-2 rounded-xl border border-rose-500/20">
                  Note from Admin: &quot;{order.cancellationRequest.rejectionReason}&quot;
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Success Banner if Paid and not cancelled */}
      {isPaidOnline && order.status !== 'Cancelled' && (
        <div className="p-6 bg-emerald-950/40 border border-emerald-500/40 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30 shrink-0">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-extrabold text-base text-white uppercase tracking-wider">
                  ORDER CONFIRMED & PAYMENT VERIFIED
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  PAID
                </span>
              </div>
              <p className="text-xs text-zinc-300 mt-1">
                Thank you, <strong className="text-white">{order.shippingAddress.fullName}</strong>! Your Cashfree online payment of{' '}
                <strong className="text-emerald-400 font-bold">&#8377;{order.total.toLocaleString('en-IN')}</strong> was completed successfully.
              </p>
            </div>
          </div>
          <div className="text-right text-[11px] font-mono text-zinc-400 shrink-0 bg-black/40 p-3 rounded-2xl border border-emerald-500/20">
            <p>Ref: <span className="text-emerald-400 font-bold">{order.gatewayPaymentId || order.transactionId || order.id}</span></p>
            <p className="text-[10px] text-zinc-500 mt-0.5">Gateway: Cashfree PG</p>
          </div>
        </div>
      )}

      {/* CANCELLATION REQUEST MODAL */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 space-y-5 relative shadow-2xl">
            <button
              type="button"
              onClick={() => setShowCancelModal(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
              <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider">
                  REQUEST CANCELLATION
                </h3>
                <p className="text-[11px] text-zinc-400">Order #{order.id}</p>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              Cancellation requests require Admin approval before processing. Submit your request below:
            </p>

            <form onSubmit={handleCancelSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                  Reason for Cancellation
                </label>
                <select
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-amber-500"
                >
                  <option value="Ordered by mistake">Ordered by mistake</option>
                  <option value="Need to change size or color">Need to change size or color</option>
                  <option value="Incorrect shipping address">Incorrect shipping address</option>
                  <option value="Found better price elsewhere">Found better price elsewhere</option>
                  <option value="Delivery time is too long">Delivery time is too long</option>
                  <option value="Other">Other / Custom Reason</option>
                </select>
              </div>

              {cancelReason === 'Other' && (
                <div>
                  <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
                    Specify Reason
                  </label>
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Please describe why you wish to cancel this order..."
                    rows={3}
                    required
                    className="w-full bg-zinc-900 border border-zinc-800 text-xs text-white rounded-xl p-3 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                >
                  DISCARD
                </button>

                <button
                  type="submit"
                  disabled={isSubmittingCancel}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-red-600/20 disabled:opacity-50"
                >
                  {isSubmittingCancel ? 'SUBMITTING...' : 'SUBMIT REQUEST'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Advanced Delivery Tracking Component */}
      <OrderTracker order={order} allowAdminControls={true} />

      {/* Order Items & Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
                PURCHASED STREETWEAR ITEMS ({order.items.length})
              </h3>
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 100% COMBED COTTON
              </span>
            </div>

            <div className="space-y-4 divide-y divide-zinc-800/60">
              {order.items.map((item, idx) => (
                <div key={idx} className="pt-4 first:pt-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                      alt={item.productName}
                      className="w-16 h-20 object-cover rounded-2xl bg-black border border-zinc-800 shadow-md shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 tracking-widest uppercase block">
                        {item.category}
                      </span>
                      <h4 className="font-display font-bold text-sm text-white">{item.productName}</h4>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Size: <strong className="text-zinc-200">{item.size}</strong> &bull; Color: <strong className="text-zinc-200">{item.color}</strong> &bull; Qty: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <span className="font-display font-extrabold text-base text-white shrink-0">
                    &#8377;{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Shipping Address & Payment Breakdown */}
        <div className="space-y-6">
          {/* Address Box */}
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-3 shadow-xl">
            <h3 className="font-display font-extrabold text-xs text-amber-400 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              Delivery Address
            </h3>
            <div className="text-xs text-zinc-300 space-y-1">
              <p className="font-bold text-white text-sm">{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              <p className="text-zinc-400 pt-1 font-mono">Contact: {order.shippingAddress.phone}</p>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-3 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
              <h3 className="font-display font-extrabold text-xs text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400" />
                Payment Summary
              </h3>
              <span
                className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                  order.paymentStatus === 'PAID'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : order.paymentStatus === 'FAILED'
                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                    : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                }`}
              >
                {order.paymentStatus || (order.paymentMethod === 'COD' ? 'PENDING (COD)' : 'PAID')}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-zinc-300">
              <div className="flex justify-between">
                <span>Payment Method</span>
                <span className="font-bold text-white uppercase">{order.paymentMethod}</span>
              </div>

              {order.gatewayOrderId && (
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-zinc-400">Gateway Order ID</span>
                  <span className="text-amber-400 font-bold">{order.gatewayOrderId}</span>
                </div>
              )}

              {order.gatewayPaymentId && (
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-zinc-400">Payment ID</span>
                  <span className="text-emerald-400 font-bold">{order.gatewayPaymentId}</span>
                </div>
              )}

              {order.transactionId && (
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-zinc-400">Txn Ref</span>
                  <span className="text-zinc-300">{order.transactionId}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-bold text-white">&#8377;{order.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Express Pan-India Shipping</span>
                {order.shippingFee === 0 ? (
                  <span className="text-amber-400 font-extrabold uppercase">FREE</span>
                ) : (
                  <span className="font-bold text-white">&#8377;{order.shippingFee}</span>
                )}
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-amber-400 font-bold">
                  <span>VIP Discount</span>
                  <span>-&#8377;{order.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="pt-3 border-t border-zinc-800 flex justify-between items-baseline">
                <span className="font-bold text-xs uppercase text-zinc-300">Total Payable</span>
                <span className="font-display font-extrabold text-xl text-amber-400">
                  &#8377;{order.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
