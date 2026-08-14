import React from 'react';
import {
  Crown,
  Instagram,
  Twitter,
  Youtube,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Truck,
  RefreshCw,
  Award,
  ShieldAlert,
} from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export const Footer: React.FC = () => {
  const { navigateTo } = useNavigation();

  return (
    <footer className="bg-[#050505] border-t border-zinc-900 text-zinc-400 text-xs">
      {/* Trust & Service Value Props Section */}
      <div className="border-b border-zinc-900/80 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#111111] border border-zinc-800/80">
            <Truck className="w-6 h-6 text-[#FFB000]" />
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">FREE EXPRESS DELIVERY</h4>
            <p className="text-[11px] text-zinc-500">On all orders above &#8377;1,999 across India</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#111111] border border-zinc-800/80">
            <RefreshCw className="w-6 h-6 text-[#FFB000]" />
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">7-DAY EASY RETURNS</h4>
            <p className="text-[11px] text-zinc-500">Hassle-free size exchange & doorstep return</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#111111] border border-zinc-800/80">
            <Award className="w-6 h-6 text-[#FFB000]" />
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">100% PREMIUM COTTON</h4>
            <p className="text-[11px] text-zinc-500">280–450 GSM luxury French Terry cotton</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#111111] border border-zinc-800/80">
            <ShieldCheck className="w-6 h-6 text-[#FFB000]" />
            <h4 className="font-bold text-xs text-white uppercase tracking-wider">100% SECURE CHECKOUT</h4>
            <p className="text-[11px] text-zinc-500">Encrypted Payments & Cash on Delivery</p>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FFB000] flex items-center justify-center text-black shadow-md shadow-[#FFB000]/20">
                <Crown className="w-5 h-5 fill-current" />
              </div>
              <span className="font-display font-extrabold text-lg text-white tracking-wider uppercase">
                ROYAL PRIME <span className="text-[#FFB000]">FASHION</span>
              </span>
            </div>

            <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
              Premium streetwear designed for modern India. Crafting heavyweight oversized silhouettes, tactical utility cargos, and luxury French Terry hoodies for high-street enthusiasts.
            </p>

            <div className="flex items-center gap-3 mt-1">
              <a
                href="https://www.instagram.com/navidul_hassan_shaikh_07?igsh=Mm44OGFzeG52eDdq"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-[#111111] border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-[#FFB000] hover:border-[#FFB000]/50 transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-[#111111] border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-[#FFB000] hover:border-[#FFB000]/50 transition-all"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-[#111111] border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-[#FFB000] hover:border-[#FFB000]/50 transition-all"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>

            <div className="text-xs text-zinc-500 space-y-1.5 mt-2">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#FFB000]" />
                <a
                  href="mailto:royalprimefashion.support@gmail.com"
                  className="hover:text-[#FFB000] transition-colors"
                >
                  royalprimefashion.support@gmail.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#FFB000]" />
                <a
                  href="tel:+919382861859"
                  className="hover:text-[#FFB000] transition-colors"
                >
                  +91 9382861859
                </a>{" "}
                (Mon-Sat, 10am - 7pm IST)
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FFB000]" />
                Bandra West, Mumbai, Maharashtra 400050
              </p>
            </div>
          </div>

          {/* Categories Column */}
          <div>
            <h3 className="font-display font-bold text-white text-xs uppercase tracking-widest mb-4 text-[#FFB000]">
              CATEGORIES
            </h3>
            <ul className="space-y-2.5 text-xs">
              {[
                { name: 'Baggy', cat: 'Baggy' },
                { name: 'Track Pant', cat: 'Track Pants' },
                { name: 'Cargo', cat: 'Cargo' },
                { name: 'T-Shirt', cat: 'T-Shirts' },
                { name: 'Shorts', cat: 'Shorts' },
                { name: 'Hoodie', cat: 'Hoodies' },
              ].map((c, i) => (
                <li key={i}>
                  <button
                    onClick={() => navigateTo('shop', { category: c.cat })}
                    className="hover:text-[#FFB000] transition-colors"
                  >
                    • {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation Column */}
          <div>
            <h3 className="font-display font-bold text-white text-xs uppercase tracking-widest mb-4 text-[#FFB000]">
              NAVIGATION
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => navigateTo('home')} className="hover:text-[#FFB000] transition-colors">
                  • Home
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('cart')} className="hover:text-[#FFB000] transition-colors">
                  • Shopping Bag
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('wishlist')} className="hover:text-[#FFB000] transition-colors">
                  • My Wishlist
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('orders')} className="hover:text-[#FFB000] transition-colors">
                  • My Orders
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('account')} className="hover:text-[#FFB000] transition-colors">
                  • My Account
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-display font-bold text-white text-xs uppercase tracking-widest mb-4 text-[#FFB000]">
              CUSTOMER CARE
            </h3>
            <ul className="space-y-2.5 text-xs mb-6">
              <li>
                <button onClick={() => navigateTo('contact')} className="hover:text-[#FFB000] transition-colors">
                  • Contact Support
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('faq')} className="hover:text-[#FFB000] transition-colors">
                  • FAQs
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('shipping-policy')} className="hover:text-[#FFB000] transition-colors">
                  • Shipping Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('return-policy')} className="hover:text-[#FFB000] transition-colors">
                  • Return Policy
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('terms-conditions')} className="hover:text-[#FFB000] transition-colors">
                  • Terms of Service
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Verified Checkout Badge */}
        <div className="mt-12 pt-8 border-t border-zinc-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} ROYAL PRIME FASHION. All Rights Reserved. Crafted in India.</p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 bg-[#111111] rounded border border-zinc-800 text-[10px] font-bold text-zinc-300">
              VERIFIED SECURE CHECKOUT
            </span>
            <span className="px-2.5 py-1 bg-[#111111] rounded border border-zinc-800 text-[10px] font-bold text-zinc-300">
              UPI / QR
            </span>
            <span className="px-2.5 py-1 bg-[#111111] rounded border border-zinc-800 text-[10px] font-bold text-zinc-300">
              CARDS & NETBANKING
            </span>
            <span className="px-2.5 py-1 bg-[#FFB000]/10 border border-[#FFB000]/30 text-[10px] font-bold text-[#FFB000]">
              CASH ON DELIVERY
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
