import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Search } from 'lucide-react';

interface FAQItem {
  q: string;
  a: string;
  category: string;
}

const FAQS_DATA: FAQItem[] = [
  {
    q: 'How long does express shipping take across India?',
    a: 'Orders are processed within 24 hours. Express air shipping takes 2 to 4 business days for metro cities (Mumbai, Delhi NCR, Bengaluru, Hyderabad, Chennai, Kolkata) and 3 to 5 business days for other regions across India.',
    category: 'Shipping & Delivery',
  },
  {
    q: 'Is Cash on Delivery (COD) available?',
    a: 'Yes, Cash on Delivery is available on almost all PIN codes across India up to ₹10,000. You can pay in cash or via UPI QR code directly to the courier executive upon doorstep delivery.',
    category: 'Payments',
  },
  {
    q: 'How does the 7-day doorstep size exchange work?',
    a: 'If your streetwear apparel does not fit as desired, raise an exchange request on our Return Portal or via WhatsApp within 7 days of delivery. Our courier partner will pick up the item from your doorstep and deliver your new size.',
    category: 'Returns & Exchanges',
  },
  {
    q: 'What does 300–400 GSM mean for streetwear fabric?',
    a: 'GSM stands for Grams per Square Meter. Standard t-shirts use thin 150-180 GSM fabric. Royal Prime uses ultra-heavyweight 280-400 GSM 100% French Terry Cotton which gives authentic boxy structure, zero transparency, and high durability.',
    category: 'Sizing & Fabric',
  },
  {
    q: 'How should I wash my Royal Prime streetwear?',
    a: 'We recommend machine washing cold inside out with similar dark colors. Do not bleach or dry clean unless specified. For graphic tees with puff print, do not iron directly over the artwork.',
    category: 'Sizing & Fabric',
  },
];

export const FAQPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['All', 'Shipping & Delivery', 'Payments', 'Returns & Exchanges', 'Sizing & Fabric'];

  const filteredFaqs = FAQS_DATA.filter((item) => {
    if (activeCategory !== 'All' && item.category !== activeCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
          <HelpCircle className="w-6 h-6" />
        </div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-white uppercase tracking-tight">
          FREQUENTLY ASKED QUESTIONS
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
          Got questions about Royal Prime sizing, express shipping, COD, or return policies? Find quick answers below.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative max-w-lg mx-auto">
        <input
          type="text"
          placeholder="Search FAQs..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-2xl focus:outline-none focus:border-amber-500"
        />
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
      </div>

      {/* Category Pills */}
      <div className="flex justify-center gap-2 overflow-x-auto pb-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
              activeCategory === c
                ? 'bg-amber-500 text-black'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* FAQ Accordion */}
      <div className="space-y-3">
        {filteredFaqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden transition-all"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm text-white hover:text-amber-300"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-amber-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-xs text-zinc-300 leading-relaxed border-t border-zinc-800/60">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
