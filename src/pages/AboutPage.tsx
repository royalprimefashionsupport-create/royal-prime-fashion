import React from 'react';
import { Crown, Award, Sparkles, ShieldCheck, Heart, ArrowRight } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export const AboutPage: React.FC = () => {
  const { navigateTo } = useNavigation();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest">
          <Crown className="w-4 h-4" />
          <span>ROYAL PRIME FASHION PHILOSOPHY</span>
        </div>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white uppercase tracking-tight">
          CRAFTING PREMIUM INDIAN STREETWEAR
        </h1>
        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
          Royal Prime Fashion was born out of a relentless obsession with true heavyweight silhouettes, meticulous tailorship, and the burgeoning youth culture of India.
        </p>
      </div>

      {/* Brand Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
            300+
          </div>
          <h3 className="font-display font-bold text-white text-base uppercase">GSM Heavyweight Standards</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            We refuse paper-thin fabrics. All our drop-shoulder oversized tees and hoodies are crafted using 280 to 400 GSM double-combed French terry cotton.
          </p>
        </div>

        <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-white text-base uppercase">Authentic Baggy Fits</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Engineered with custom wider hem sweeps, vintage acid washes, and tactical utility straps designed specifically for modern Indian street drape.
          </p>
        </div>

        <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-display font-bold text-white text-base uppercase">Ethically Made in Mumbai</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            From raw cotton spinning to custom metal hardware engraving and high-density puff printing, our production is 100% homegrown in Mumbai, India.
          </p>
        </div>
      </div>

      {/* CTA section */}
      <div className="p-8 sm:p-12 bg-gradient-to-r from-zinc-950 via-zinc-900 to-amber-950/60 border border-zinc-800 rounded-3xl text-center space-y-4">
        <h2 className="font-display font-extrabold text-2xl text-white uppercase">
          READY TO ELEVATE YOUR WARDROBE?
        </h2>
        <p className="text-xs text-zinc-400 max-w-md mx-auto">
          Explore our signature drops with free express delivery across India on orders over &#8377;1,999.
        </p>
        <button
          onClick={() => navigateTo('shop')}
          className="px-8 py-3.5 bg-amber-500 text-black font-extrabold text-xs uppercase rounded-2xl shadow-xl shadow-amber-500/20 inline-flex items-center gap-2"
        >
          Explore Full Collection <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
