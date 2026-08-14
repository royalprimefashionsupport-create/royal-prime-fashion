import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-zinc-300 text-sm leading-relaxed">
      <div className="pb-6 border-b border-zinc-800 space-y-2">
        <span className="text-xs font-bold text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" /> LEGAL DOCUMENTATION
        </span>
        <h1 className="font-display font-extrabold text-3xl text-white uppercase">PRIVACY POLICY</h1>
        <p className="text-xs text-zinc-400">Last updated: August 2026 &bull; Royal Prime Fashion India</p>
      </div>

      <div className="space-y-6 bg-zinc-900/60 p-6 sm:p-8 rounded-3xl border border-zinc-800">
        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">1. Information We Collect</h2>
          <p>
            When you visit or place an order on Royal Prime Fashion, we collect information required to fulfill your purchase and provide express delivery across India. This includes your full name, shipping address, mobile phone number, email address, and payment method selection.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">2. Payment Security</h2>
          <p>
            We prioritize zero-trust payment security. All online transactions (UPI, Credit/Debit Cards, NetBanking) are processed via SSL-encrypted payment gateway pipelines. We do not store full credit card numbers or banking passwords on our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">3. SMS & WhatsApp Order Updates</h2>
          <p>
            We use your mobile phone number exclusively to transmit automated order confirmation receipts, express AWB tracking links, and doorstep delivery coordination alerts via SMS and WhatsApp.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display font-bold text-white text-base uppercase text-amber-400">4. Contact Privacy Officer</h2>
          <p>
            For any data privacy inquiries or account data deletion requests, contact our privacy team at <strong className="text-white">royalprimefashion.support@gmail.com</strong>.
          </p>
        </section>
      </div>
    </div>
  );
};
