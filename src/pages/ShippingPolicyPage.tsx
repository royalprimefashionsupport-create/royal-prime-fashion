import React from 'react';
import { Truck, ShieldCheck } from 'lucide-react';

export const ShippingPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-zinc-300 text-sm leading-relaxed">
      <div className="pb-6 border-b border-zinc-800 space-y-2">
        <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
          <Truck className="w-4 h-4" /> EXPRESS PAN-INDIA SHIPPING
        </span>
        <h1 className="font-display font-extrabold text-3xl text-white uppercase">SHIPPING & DELIVERY POLICY</h1>
        <p className="text-xs text-zinc-400">Royal Prime Fashion India</p>
      </div>

      <div className="space-y-6 bg-zinc-900/60 p-6 sm:p-8 rounded-3xl border border-zinc-800">
        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">1. Free Shipping Threshold</h2>
          <p>
            All orders over &#8377;1,999 qualify for FREE Express Air Delivery across India. Standard orders incur a flat &#8377;99 shipping fee.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">2. Delivery Timelines</h2>
          <p>
            Metro Cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Kolkata, Chennai): 2 to 3 Business Days.<br />
            Rest of India: 3 to 5 Business Days.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">3. Live Shipment Tracking</h2>
          <p>
            Once shipped, an SMS and WhatsApp alert with your RPX Airway Bill (AWB) tracking number will be sent.
          </p>
        </section>
      </div>
    </div>
  );
};
