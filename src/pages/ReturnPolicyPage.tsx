import React from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

export const ReturnPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-zinc-300 text-sm leading-relaxed">
      <div className="pb-6 border-b border-zinc-800 space-y-2">
        <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
          <RefreshCw className="w-4 h-4" /> 7-DAY HASSLE-FREE EXCHANGE
        </span>
        <h1 className="font-display font-extrabold text-3xl text-white uppercase">RETURN & EXCHANGE POLICY</h1>
        <p className="text-xs text-zinc-400">Royal Prime Fashion India</p>
      </div>

      <div className="space-y-6 bg-zinc-900/60 p-6 sm:p-8 rounded-3xl border border-zinc-800">
        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">1. 7-Day Replacement Window</h2>
          <p>
            We offer a 7-day doorstep exchange for sizing adjustments or damaged items. Products must be unwashed, unused, and returned in their original Royal Prime zip pouch with tags intact.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">2. Doorstep Pickup</h2>
          <p>
            Our logistics team will initiate a reverse pickup from your address within 24-48 hours of your exchange request.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">3. Refunds for COD</h2>
          <p>
            Refunds for Cash on Delivery orders are issued as Royal Prime store credit or direct UPI bank transfer upon quality check approval.
          </p>
        </section>
      </div>
    </div>
  );
};
