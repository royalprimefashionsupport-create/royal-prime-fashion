import React, { useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Flame,
  Award,
  ShieldCheck,
  Truck,
  RefreshCw,
  Star,
  CheckCircle2,
  Mail,
  ChevronDown,
  Clock,
} from 'lucide-react';
import { getActiveCategories, REVIEWS_DATA } from '../data/products';
import { ProductGrid } from '../components/product/ProductGrid';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { useProducts } from '../context/ProductContext';

export const HomePage: React.FC = () => {
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();
  const { products } = useProducts();

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [promoClaimed, setPromoClaimed] = useState(false);

  // Filter products by category/status using existing data
  const activeProducts = products.filter((p) => !p.status || p.status === 'Active');
  const trendingProducts = activeProducts.filter((p) => p.isTrending).slice(0, 4);
  const newArrivals = activeProducts.filter((p) => p.isNewArrival).slice(0, 4);
  const bestSellers = activeProducts.filter((p) => p.isBestSeller).slice(0, 4);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setPromoClaimed(true);
      showToast('Welcome to Royal Prime Club! Use code ROYALFIRST for 15% off.', 'success');
    }
  };

  const activeCategories = getActiveCategories();
  const categoryCards = activeCategories.map((c) => ({
    name: c.name.toUpperCase(),
    sub: c.tagline.toUpperCase(),
    cat: c.name,
    image: c.image,
  }));

  return (
    <div className="space-y-20 pb-16 bg-[#050505] text-zinc-100 selection:bg-[#FFB000] selection:text-black">
      {/* 1. Large Cinematic Fashion Hero Section */}
      <section className="relative overflow-hidden bg-[#080808] border-b border-zinc-900 min-h-[82vh] lg:min-h-[88vh] flex items-center justify-center">
        {/* Background Fashion Shot Image with Dark Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=2000"
            alt="Royal Prime Fashion Streetwear"
            className="w-full h-full object-cover object-center opacity-40 mix-blend-luminosity scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/75 to-[#050505]/40" />
          <div className="absolute inset-0 bg-[radial-gradient(#FFB000_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />
        </div>

        {/* Hero Content Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center z-10 flex flex-col items-center">
          {/* Eyebrow Gold Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] text-[11px] font-extrabold uppercase tracking-[0.25em] mb-6 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-[#FFB000]" />
            <span>EST. 2026 &bull; ROYAL PRIME FASHION</span>
          </div>

          {/* Main Headline */}
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-7xl text-white tracking-tight leading-none uppercase max-w-5xl mb-4">
            2026 URBAN <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFB000] via-[#F59E0B] to-amber-200">
              COLLECTION
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-[#FFB000] font-extrabold text-xs sm:text-sm uppercase tracking-[0.3em] mb-4">
            PREMIUM STREETWEAR FOR THE MODERN GENERATION
          </p>

          {/* Description */}
          <p className="text-zinc-300 text-sm sm:text-base max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
            Discover heavyweight denim, oversized silhouettes, premium track pants and luxury streetwear designed for everyday confidence.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button
              onClick={() => navigateTo('shop')}
              className="px-8 py-4 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-[#FFB000]/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 group"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>SHOP NOW &rarr;</span>
            </button>

            <button
              onClick={() => navigateTo('shop', { category: 'Track Pants' })}
              className="px-8 py-4 bg-[#080808]/90 hover:bg-zinc-900 border border-[#FFB000]/40 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-2xl hover:border-[#FFB000] backdrop-blur-md transition-all flex items-center justify-center gap-2 group"
            >
              <span>EXPLORE TRACK PANTS</span>
              <ArrowRight className="w-4 h-4 text-[#FFB000] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Scroll Down Indicator */}
          <div className="mt-12 hidden sm:flex flex-col items-center gap-1.5 text-zinc-500 text-[10px] uppercase tracking-widest font-bold">
            <span>SCROLL TO EXPLORE</span>
            <ChevronDown className="w-4 h-4 text-[#FFB000] animate-bounce" />
          </div>
        </div>
      </section>

      {/* 2. Brand Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#111111] border border-zinc-800/90 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-zinc-800/80">
            <div className="pt-4 md:pt-0">
              <p className="font-display font-extrabold text-2xl sm:text-4xl text-[#FFB000]">14.5oz</p>
              <p className="text-xs text-zinc-300 font-bold uppercase tracking-wider mt-1">RIGID DENIM</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="font-display font-extrabold text-2xl sm:text-4xl text-white">450GSM</p>
              <p className="text-xs text-zinc-300 font-bold uppercase tracking-wider mt-1">HEAVY HOODIES</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="font-display font-extrabold text-2xl sm:text-4xl text-[#FFB000]">100%</p>
              <p className="text-xs text-zinc-300 font-bold uppercase tracking-wider mt-1">PREMIUM COTTON</p>
            </div>
            <div className="pt-4 md:pt-0">
              <p className="font-display font-extrabold text-2xl sm:text-4xl text-white">&#8377;1,999+</p>
              <p className="text-xs text-zinc-300 font-bold uppercase tracking-wider mt-1">FREE EXPRESS DELIVERY</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Browse By Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold text-[#FFB000] uppercase tracking-widest block mb-1">
              FIND YOUR FIT
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-wide">
              BROWSE BY CATEGORY
            </h2>
            <p className="text-xs text-zinc-400 mt-1">BUILT FOR THE STREET</p>
          </div>
          <button
            onClick={() => navigateTo('shop')}
            className="text-xs font-bold text-[#FFB000] hover:underline flex items-center gap-1 mt-3 md:mt-0 uppercase tracking-wider"
          >
            Explore All Categories <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {categoryCards.map((cat, index) => (
            <div
              key={index}
              onClick={() => navigateTo('shop', { category: cat.cat })}
              className="group relative bg-[#111111] rounded-2xl overflow-hidden border border-zinc-800 hover:border-[#FFB000]/80 transition-all cursor-pointer aspect-[4/5] flex flex-col justify-end p-5 shadow-2xl"
            >
              <img
                src={cat.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=600'}
                alt={cat.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out opacity-60 group-hover:opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              <div className="relative z-10 space-y-1">
                <span className="text-[10px] font-extrabold text-[#FFB000] tracking-widest uppercase block">
                  {cat.sub}
                </span>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white group-hover:text-[#FFB000] transition-colors uppercase">
                  {cat.name}
                </h3>
                <div className="pt-2 flex items-center gap-1.5 text-xs font-bold text-zinc-300 group-hover:text-white uppercase tracking-wider">
                  <span>SHOP NOW</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FFB000] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Trending Now Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-2">
          <Flame className="w-5 h-5 text-[#FFB000] fill-[#FFB000] animate-bounce" />
          <span className="text-xs font-bold text-[#FFB000] uppercase tracking-widest">HOT ON THE STREETS</span>
        </div>
        <ProductGrid
          products={trendingProducts}
          title="TRENDING NOW"
          subtitle="THE PIECES EVERYONE'S TALKING ABOUT"
        />
      </section>

      {/* 5. Featured Spotlight Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#050505] via-[#111111] to-amber-950/40 border border-[#FFB000]/30 p-8 sm:p-12 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#FFB000] text-black font-extrabold text-[11px] uppercase tracking-widest rounded-full">
              FEATURED SPOTLIGHT
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-white uppercase tracking-tight leading-tight">
              450GSM HEAVYWEIGHT GOLD CREST HOODIES
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed">
              Crafted for the perfect heavyweight silhouette. Premium French Terry construction with a luxury streetwear finish.
            </p>
            <div className="pt-2">
              <button
                onClick={() => navigateTo('shop', { category: 'Hoodies' })}
                className="px-8 py-4 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-[#FFB000]/20 hover:scale-105 transition-all inline-flex items-center gap-2"
              >
                <span>SHOP HOODIES →</span>
              </button>
            </div>
          </div>

          <div className="shrink-0 w-full lg:w-96 aspect-square rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl relative group">
            <img
              src="https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=1000"
              alt="450GSM Heavyweight Gold Crest Hoodie"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
              <span className="text-xs font-bold text-[#FFB000] uppercase tracking-widest">
                Monarch 400 GSM Heavyweight Fleece Hoodie
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Best Sellers Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductGrid
          products={bestSellers}
          title="BEST SELLERS"
          subtitle="BUILT TO BE WORN. DESIGNED TO STAND OUT."
        />
      </section>

      {/* 7. New Drops Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ProductGrid
          products={newArrivals}
          title="NEW DROPS"
          subtitle="FRESH SILHOUETTES. NEW ENERGY."
        />
      </section>

      {/* 8. Brand Promise / Trust Section */}
      <section className="bg-[#080808] py-16 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold text-[#FFB000] uppercase tracking-widest">THE ROYAL STANDARDS</span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-wide mt-1">
              LUXURY STREETWEAR ASSURANCE
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-6 bg-[#111111] rounded-2xl border border-zinc-800/80 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] flex items-center justify-center mb-4">
                <Truck className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-white text-xs sm:text-sm mb-1 uppercase">FREE EXPRESS DELIVERY</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                On orders above &#8377;1,999 across India
              </p>
            </div>

            <div className="p-6 bg-[#111111] rounded-2xl border border-zinc-800/80 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] flex items-center justify-center mb-4">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-white text-xs sm:text-sm mb-1 uppercase">7-DAY EASY RETURNS</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Hassle-free size exchange & doorstep return
              </p>
            </div>

            <div className="p-6 bg-[#111111] rounded-2xl border border-zinc-800/80 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-white text-xs sm:text-sm mb-1 uppercase">PREMIUM COTTON</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                280–450 GSM heavyweight quality
              </p>
            </div>

            <div className="p-6 bg-[#111111] rounded-2xl border border-zinc-800/80 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-white text-xs sm:text-sm mb-1 uppercase">SECURE CHECKOUT</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Safe payments & Cash on Delivery
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="text-xs font-bold text-[#FFB000] uppercase tracking-widest">VERIFIED COMMUNITY</span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-wide mt-1">
            WHAT OUR COMMUNITY SAYS
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {REVIEWS_DATA.map((rev) => (
            <div key={rev.id} className="p-6 bg-[#111111] rounded-2xl border border-zinc-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 mb-3 text-[#FFB000]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-zinc-300 italic mb-4 leading-relaxed">"{rev.comment}"</p>
              </div>

              <div className="pt-3 border-t border-zinc-800/80">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white">{rev.userName}</span>
                  <span className="text-[10px] text-zinc-500">{rev.userCity}</span>
                </div>
                <p className="text-[10px] text-[#FFB000] mt-1 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3 text-[#FFB000]" />
                  Verified Buyer &bull; {rev.productName}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Royal Prime Club Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 bg-[#111111] border border-zinc-800 rounded-3xl text-center max-w-3xl mx-auto relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-[#FFB000]/10 text-[#FFB000] flex items-center justify-center mx-auto mb-4 border border-[#FFB000]/30">
            <Mail className="w-6 h-6" />
          </div>

          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-wide mb-2">
            JOIN THE ROYAL PRIME CLUB
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mb-6">
            Get first access to new drops, exclusive offers and limited collections.
          </p>

          {promoClaimed ? (
            <div className="bg-[#FFB000]/10 border border-[#FFB000]/40 p-4 rounded-2xl max-w-md mx-auto">
              <p className="text-sm font-bold text-[#FFB000] mb-1">YOU'RE IN THE CLUB!</p>
              <p className="text-xs text-zinc-300">
                Use code <span className="font-mono font-bold text-[#FFB000] bg-black px-2 py-0.5 rounded">ROYALFIRST</span> for 15% OFF at checkout.
              </p>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="bg-[#050505] border border-zinc-800 text-xs sm:text-sm text-white placeholder-zinc-500 px-4 py-3 rounded-xl focus:outline-none focus:border-[#FFB000] flex-grow"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#FFB000]/20 shrink-0"
              >
                JOIN THE CLUB &rarr;
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 11. Final Cinematic Fashion CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-10 sm:p-16 bg-gradient-to-br from-[#080808] via-[#111111] to-[#050505] border border-[#FFB000]/30 rounded-3xl text-center space-y-4">
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white uppercase tracking-tight">
            WEAR THE DIFFERENCE.
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto">
            Premium streetwear for people who don't follow the crowd.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigateTo('shop')}
              className="px-8 py-4 bg-[#FFB000] hover:bg-[#D89400] text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider rounded-2xl shadow-xl shadow-[#FFB000]/20 hover:scale-105 transition-all"
            >
              SHOP COLLECTION
            </button>
            <button
              onClick={() => navigateTo('shop', { category: 'Baggy' })}
              className="px-8 py-4 bg-[#050505] hover:bg-zinc-900 border border-zinc-700 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-2xl hover:border-[#FFB000] transition-all"
            >
              EXPLORE NEW DROPS
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
