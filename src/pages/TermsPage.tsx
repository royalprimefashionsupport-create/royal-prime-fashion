import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-zinc-300 text-sm leading-relaxed">
      <div className="pb-6 border-b border-zinc-800 space-y-2">
        <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" /> TERMS OF SERVICE
        </span>
        <h1 className="font-display font-extrabold text-3xl text-white uppercase">TERMS & CONDITIONS</h1>
        <p className="text-xs text-zinc-400">Royal Prime Fashion India &bull; August 2026</p>
      </div>

      <div className="space-y-6 bg-zinc-900/60 p-6 sm:p-8 rounded-3xl border border-zinc-800">
        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">1. Acceptance of Terms</h2>
          <p>
            By accessing and purchasing from Royal Prime Fashion, you agree to comply with our store policies, delivery guidelines, and care instructions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">2. Product Authenticity & GSM Guarantees</h2>
          <p>
            All streetwear apparel is manufactured using 100% heavyweight combed cotton (280–400 GSM) with custom metal hardware. Colors may vary slightly due to studio lighting.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">3. Orders & Cancellation</h2>
          <p>
            Orders can be cancelled before dispatch directly from your member dashboard or by contacting customer support.
          </p>
        </section>
      </div>
    </div>
  );
};
