import React, { useEffect } from 'react';
import { Package, ChevronRight, ShoppingBag, Truck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { formatOrderTimestamp } from '../lib/dateUtils';

export const OrdersPage: React.FC = () => {
  const { user, isLoggedIn, orders, refreshOrders } = useAuth();
  const { navigateTo } = useNavigation();

  useEffect(() => {
    if (isLoggedIn) {
      refreshOrders();
    }
  }, [isLoggedIn]);

  if (!isLoggedIn || !user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto text-amber-400 shadow-xl shadow-amber-500/10">
          <Package className="w-10 h-10" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-2xl text-white uppercase tracking-wider mb-2">
            MEMBER ORDERS & TRACKING
          </h1>
          <p className="text-zinc-400 text-xs max-w-sm mx-auto leading-relaxed">
            Please sign in to view your order history, live express tracking, and download receipts.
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

  if (orders.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <Package className="w-12 h-12 text-zinc-500 mx-auto" />
        <h2 className="font-display font-bold text-xl text-white uppercase">NO ORDERS YET</h2>
        <p className="text-xs text-zinc-400">You haven't placed any orders yet.</p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-6 py-3 bg-amber-500 text-black font-bold text-xs uppercase rounded-xl"
        >
          Explore Streetwear Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="pb-4 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-tight">
            MY ORDERS & TRACKING
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            View past purchases, express tracking, and order receipts
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshOrders()}
          className="px-3.5 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-bold text-zinc-300 hover:text-white hover:border-amber-500/40 transition-all"
        >
          Refresh Orders
        </button>
      </div>

      <div className="space-y-4">
        {orders.map((ord) => {
          const isPaid = ord.paymentStatus === 'PAID' || ord.status === 'Order Confirmed';
          const isCancelled = ord.status === 'Cancelled' || ord.cancellationRequest?.status === 'APPROVED';
          const isCancelPending = ord.cancellationRequest?.status === 'PENDING';
          const isCancelRejected = ord.cancellationRequest?.status === 'REJECTED';

          return (
            <div
              key={ord.id}
              onClick={() => navigateTo('order-details', { orderId: ord.id })}
              className="p-5 bg-zinc-900/90 border border-zinc-800 rounded-3xl hover:border-amber-500/50 cursor-pointer transition-all space-y-4"
            >
              {/* Top info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800/80">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2.5 rounded-xl border ${
                      isCancelled
                        ? 'bg-red-500/10 text-red-400 border-red-500/30'
                        : isCancelPending
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                        : isPaid
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                    }`}
                  >
                    {isPaid ? <CheckCircle2 className="w-5 h-5" /> : <Package className="w-5 h-5" />}
                  </div>
                  <div>
                    <span className="font-mono font-bold text-sm text-amber-400 block">{ord.id}</span>
                    <span className="text-[11px] text-zinc-500">Placed on {formatOrderTimestamp(ord.createdAt || ord.date)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isCancelled ? (
                    <span className="text-xs font-extrabold px-3 py-1 rounded-full uppercase border bg-red-500/20 text-red-400 border-red-500/30">
                      ORDER CANCELLED
                    </span>
                  ) : isCancelPending ? (
                    <span className="text-xs font-extrabold px-3 py-1 rounded-full uppercase border bg-amber-500/20 text-amber-300 border-amber-500/30 animate-pulse">
                      CANCELLATION PENDING
                    </span>
                  ) : (
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase border ${
                        isPaid
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {ord.status}
                      {isCancelRejected && ' (Cancellation Rejected)'}
                    </span>
                  )}
                  <span className="font-display font-extrabold text-base text-white">
                    &#8377;{ord.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Item preview */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 overflow-x-auto">
                  {ord.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 shrink-0 bg-zinc-950 p-2 rounded-xl border border-zinc-800">
                      <img src={item.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'} alt="" className="w-10 h-12 object-cover rounded-lg bg-black" />
                      <div className="text-[11px]">
                        <p className="font-bold text-white line-clamp-1 max-w-[140px]">{item.productName}</p>
                        <p className="text-zinc-500">Size {item.size} &bull; Qty {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 shrink-0">
                  Order Details <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
