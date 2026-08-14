import React, { useState } from 'react';
import {
  PackageCheck,
  FileCheck2,
  Boxes,
  PackageOpen,
  Truck,
  Navigation,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  HelpCircle,
  Clock,
  Sparkles,
  ChevronRight,
  ShieldAlert,
  Send,
  X,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatOrderTimestamp } from '../../lib/dateUtils';

interface OrderTrackerProps {
  order: Order;
  allowAdminControls?: boolean;
}

interface StageDetail {
  status: OrderStatus;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STAGES: StageDetail[] = [
  {
    status: 'Order Placed',
    label: 'Order Placed',
    description: 'Received & payment verified by system',
    icon: PackageCheck,
  },
  {
    status: 'Order Confirmed',
    label: 'Order Confirmed',
    description: 'Inventory reserved & order allocated',
    icon: FileCheck2,
  },
  {
    status: 'Processing',
    label: 'Processing',
    description: 'Quality check & 280-400 GSM inspection',
    icon: Boxes,
  },
  {
    status: 'Packed',
    label: 'Packed',
    description: 'Sealed in Royal Prime zip-lock pouch',
    icon: PackageOpen,
  },
  {
    status: 'Shipped',
    label: 'Shipped',
    description: 'Handed over to RPX Express Air logistics',
    icon: Truck,
  },
  {
    status: 'Out for Delivery',
    label: 'Out for Delivery',
    description: 'Agent dispatched for doorstep delivery',
    icon: Navigation,
  },
  {
    status: 'Delivered',
    label: 'Delivered',
    description: 'Successfully handed to customer',
    icon: CheckCircle2,
  },
];

export const OrderTracker: React.FC<OrderTrackerProps> = ({ order, allowAdminControls = true }) => {
  const { updateOrderStatus } = useAuth();
  const { showToast } = useToast();

  const [copied, setCopied] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSubmitted, setSupportSubmitted] = useState(false);
  const [showShipmentModal, setShowShipmentModal] = useState(false);

  const currentStageIndex = STAGES.findIndex((s) => s.status === order.status);
  const activeIndex = currentStageIndex !== -1 ? currentStageIndex : 0;
  const progressPercent = Math.min(100, Math.max(0, (activeIndex / (STAGES.length - 1)) * 100));

  const handleCopyAWB = () => {
    const awb = order.trackingNumber || 'RPX-IN-994821';
    navigator.clipboard.writeText(awb);
    setCopied(true);
    showToast('AWB Tracking Number copied to clipboard', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSubmitted(true);
    showToast('Support ticket logged. Priority support team notified!', 'success');
    setTimeout(() => {
      setShowSupportModal(false);
      setSupportSubmitted(false);
      setSupportMessage('');
    }, 2000);
  };

  return (
    <div className="bg-zinc-900/90 border border-zinc-800/90 rounded-3xl p-5 sm:p-8 space-y-8 shadow-2xl relative overflow-hidden">
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-extrabold text-[10px] tracking-widest uppercase">
              <Sparkles className="w-3 h-3" /> LIVE EXPRESS TRACKING
            </span>
            {order.status === 'Delivered' ? (
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full uppercase">
                COMPLETED
              </span>
            ) : (
              <span className="text-[10px] font-bold text-amber-300 bg-amber-500/15 border border-amber-500/40 px-2.5 py-0.5 rounded-full uppercase animate-pulse">
                IN TRANSIT
              </span>
            )}
          </div>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white font-mono tracking-tight pt-1">
            AWB: {order.trackingNumber || 'RPX-IN-994821'}
          </h2>
          <p className="text-xs text-zinc-400">
            Order <strong className="text-zinc-200">#{order.id}</strong> &bull; Placed on {formatOrderTimestamp(order.stageTimestamps?.['Order Placed'] || order.createdAt || order.date)}
          </p>
        </div>

        {/* Quick Action Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAWB}
            className="px-3.5 py-2 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-zinc-300 rounded-xl transition-all flex items-center gap-2"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-amber-400" />}
            <span>{copied ? 'Copied' : 'Copy AWB'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowShipmentModal(true)}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Shipment Hub</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSupportModal(true)}
            className="px-3.5 py-2 bg-zinc-950 hover:bg-zinc-800 border border-amber-500/30 text-amber-400 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Need Help?</span>
          </button>
        </div>
      </div>

      {/* Live Estimated Delivery Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-zinc-900 to-zinc-950 border border-amber-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
              ESTIMATED DELIVERY DATE
            </span>
            <span className="font-display font-extrabold text-base sm:text-lg text-white">
              {order.estimatedDelivery || '3 to 5 Business Days'}
            </span>
          </div>
        </div>

        <div className="text-xs text-zinc-400 border-t sm:border-t-0 sm:border-l border-zinc-800 pt-2 sm:pt-0 sm:pl-4">
          <p className="text-zinc-300 font-medium">
            Courier: <span className="text-amber-400 font-bold">{order.courierName || 'RPX Express Air India'}</span>
          </p>
          <p className="text-[11px] text-zinc-500">
            Location: {order.currentLocation || 'In Transit - Sort Hub Mumbai'}
          </p>
        </div>
      </div>

      {/* Progress Line & Timeline Nodes — Desktop View */}
      <div className="hidden lg:block space-y-6 pt-2">
        <div className="relative">
          {/* Base Gray Bar */}
          <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
            {/* Glowing Active Gold Bar */}
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-700 ease-out shadow-[0_0_12px_rgba(245,158,11,0.8)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Node Circles Overlay */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full flex items-center justify-between px-1 pointer-events-none">
            {STAGES.map((stage, idx) => {
              const isCompleted = idx < activeIndex;
              const isActive = idx === activeIndex;
              const Icon = stage.icon;

              return (
                <div
                  key={stage.status}
                  className="pointer-events-auto flex flex-col items-center group relative"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isActive
                        ? 'bg-amber-400 text-black ring-4 ring-amber-500/30 scale-125 shadow-[0_0_20px_rgba(245,158,11,0.6)] z-10'
                        : isCompleted
                        ? 'bg-amber-500 text-black shadow-md'
                        : 'bg-zinc-950 border border-zinc-800 text-zinc-600'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5 stroke-[3]" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop Stage Cards Grid */}
        <div className="grid grid-cols-7 gap-2 pt-3">
          {STAGES.map((stage, idx) => {
            const isCompleted = idx < activeIndex;
            const isActive = idx === activeIndex;
            const Icon = stage.icon;
            const rawTimestamp = order.stageTimestamps?.[stage.status];
            const formattedTimestamp = formatOrderTimestamp(
              rawTimestamp,
              (stage.status === 'Order Placed' || isCompleted || isActive) ? (order.createdAt || order.date) : undefined
            );

            return (
              <div
                key={stage.status}
                className={`p-3 rounded-2xl border transition-all text-center flex flex-col justify-between min-h-[135px] ${
                  isActive
                    ? 'bg-amber-500/10 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.15)] ring-1 ring-amber-400/50'
                    : isCompleted
                    ? 'bg-zinc-950/90 border-zinc-800/90 text-zinc-300'
                    : 'bg-zinc-950/40 border-zinc-900/80 text-zinc-600 opacity-60'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex justify-center">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400 animate-bounce' : isCompleted ? 'text-amber-400' : 'text-zinc-600'}`} />
                  </div>
                  <h4 className={`text-[11px] font-bold uppercase tracking-wider ${isActive ? 'text-amber-400 font-extrabold' : 'text-zinc-200'}`}>
                    {stage.label}
                  </h4>
                  <p className="text-[10px] text-zinc-400 line-clamp-2 leading-tight">
                    {stage.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-800/60 mt-2">
                  {formattedTimestamp ? (
                    <span className="text-[9px] font-mono text-amber-400/90 block font-bold leading-tight">
                      {formattedTimestamp}
                    </span>
                  ) : isActive ? (
                    <span className="text-[9px] font-bold uppercase text-amber-400 bg-amber-500/20 px-1.5 py-0.5 rounded inline-block">
                      CURRENT
                    </span>
                  ) : (
                    <span className="text-[9px] text-zinc-600 uppercase font-mono block">
                      PENDING
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile/Tablet Vertical Continuous Timeline View */}
      <div className="lg:hidden space-y-4 pt-2">
        <div className="relative pl-6 border-l-2 border-zinc-800 space-y-6">
          {/* Animated Gold Fill on Left Vertical Line */}
          <div
            className="absolute top-0 left-[-2px] w-[2px] bg-amber-400 rounded-full transition-all duration-700"
            style={{ height: `${progressPercent}%` }}
          />

          {STAGES.map((stage, idx) => {
            const isCompleted = idx < activeIndex;
            const isActive = idx === activeIndex;
            const Icon = stage.icon;
            const rawTimestamp = order.stageTimestamps?.[stage.status];
            const formattedTimestamp = formatOrderTimestamp(
              rawTimestamp,
              (stage.status === 'Order Placed' || isCompleted || isActive) ? (order.createdAt || order.date) : undefined
            );

            return (
              <div key={stage.status} className="relative">
                {/* Node Icon on Vertical Line */}
                <div
                  className={`absolute -left-[35px] top-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                    isActive
                      ? 'bg-amber-400 text-black border-amber-300 ring-4 ring-amber-500/20 scale-110 shadow-[0_0_15px_rgba(245,158,11,0.5)]'
                      : isCompleted
                      ? 'bg-amber-500 text-black border-amber-500'
                      : 'bg-zinc-950 text-zinc-600 border-zinc-800'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
                </div>

                {/* Mobile Stage Content Box */}
                <div
                  className={`p-4 rounded-2xl border transition-all space-y-2 ${
                    isActive
                      ? 'bg-amber-500/10 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                      : isCompleted
                      ? 'bg-zinc-950/80 border-zinc-800'
                      : 'bg-zinc-950/30 border-zinc-900 opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-amber-400 font-extrabold' : 'text-white'}`}>
                        {stage.label}
                      </h4>
                      {isActive && (
                        <span className="text-[9px] font-extrabold bg-amber-500 text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    {formattedTimestamp ? (
                      <span className="text-[10px] font-mono text-amber-400 font-bold">
                        {formattedTimestamp}
                      </span>
                    ) : isActive ? (
                      <span className="text-[10px] font-mono text-amber-400/70 font-medium italic">
                        In Progress
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-600">
                        Pending
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400">{stage.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>


      {/* MODAL 1: Shipment Hub Details */}
      {showShipmentModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-lg w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowShipmentModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 rounded-xl bg-zinc-950"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                RPX AIRWAY BILL DOSSIER
              </span>
              <h3 className="font-display font-extrabold text-xl text-white">
                SHIPMENT DETAILS #{order.trackingNumber || 'RPX-IN-994821'}
              </h3>
            </div>

            <div className="space-y-3 bg-zinc-950 p-4 rounded-2xl border border-zinc-800 text-xs text-zinc-300">
              <div className="flex justify-between py-1 border-b border-zinc-800/80">
                <span className="text-zinc-500">Carrier Network</span>
                <span className="font-bold text-white">{order.courierName || 'RPX Express Air India'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-800/80">
                <span className="text-zinc-500">Service Type</span>
                <span className="font-bold text-amber-400">Doorstep Guaranteed Air Delivery</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-800/80">
                <span className="text-zinc-500">Dispatch Date</span>
                <span className="font-bold text-white">{formatOrderTimestamp(order.dispatchDate || order.createdAt || order.date)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-zinc-800/80">
                <span className="text-zinc-500">Current Hub</span>
                <span className="font-bold text-white">{order.currentLocation || 'Sort Hub, Air Cargo Terminal'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-zinc-500">Destination</span>
                <span className="font-bold text-white">
                  {order.shippingAddress.city}, {order.shippingAddress.pincode}
                </span>
              </div>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs rounded-xl flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p>
                Live GPS location telemetry updates automatically at every major postal facility along the transport corridor.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleCopyAWB}
                className="flex-1 py-3 bg-zinc-950 border border-zinc-700 text-white font-bold text-xs uppercase rounded-xl hover:bg-zinc-800 flex items-center justify-center gap-2"
              >
                <Copy className="w-4 h-4 text-amber-400" /> Copy Tracking Number
              </button>
              <button
                type="button"
                onClick={() => setShowShipmentModal(false)}
                className="py-3 px-6 bg-amber-500 text-black font-extrabold text-xs uppercase rounded-xl hover:bg-amber-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Support Request Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowSupportModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 rounded-xl bg-zinc-950"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" /> ROYAL CONCIERGE HELP
              </span>
              <h3 className="font-display font-extrabold text-xl text-white">
                HELP WITH ORDER #{order.id}
              </h3>
            </div>

            {supportSubmitted ? (
              <div className="p-6 text-center space-y-3 bg-zinc-950 rounded-2xl border border-amber-500/30">
                <CheckCircle2 className="w-10 h-10 text-amber-400 mx-auto animate-bounce" />
                <h4 className="font-bold text-white uppercase text-sm">SUPPORT TICKET LOGGED</h4>
                <p className="text-xs text-zinc-400">
                  Our dedicated street fashion concierge will reach out to you via SMS/Email within 2 business hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">
                    How can we assist with order #{order.id}?
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="E.g., I need to update my delivery address or request priority doorstep delivery..."
                    className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 p-3 rounded-xl focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-[11px] text-zinc-400">
                  Direct Concierge Support:{" "}
                  <a href="tel:+919382861859" className="text-amber-400 font-bold hover:underline">
                    +91 9382861859
                  </a>{" "}
                  |{" "}
                  <a
                    href="https://wa.me/919382861859"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 font-bold hover:underline"
                  >
                    WhatsApp
                  </a>{" "}
                  (10 AM - 8 PM IST)
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Send Request to Priority Concierge
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
