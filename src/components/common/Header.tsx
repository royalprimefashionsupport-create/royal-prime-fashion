import React, { useState } from 'react';
import {
  Crown,
  Search,
  Heart,
  ShoppingBag,
  User as UserIcon,
  Menu,
  X,
  ChevronRight,
  LogOut,
  Package,
  UserCheck,
  ShieldAlert,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../context/NavigationContext';

import { getActiveCategories } from '../../data/products';

export const Header: React.FC = () => {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isLoggedIn, logout } = useAuth();
  const { route, params, navigateTo } = useNavigation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateTo('shop', { search: searchQuery.trim() });
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const activeCategories = getActiveCategories();
  const navItems: Array<{ label: string; path: 'home' | 'shop'; category?: string }> = [
    { label: 'HOME', path: 'home' },
    { label: 'SHOP', path: 'shop' },
    ...activeCategories.map((c) => ({
      label: c.name.toUpperCase(),
      path: 'shop' as const,
      category: c.name,
    })),
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-zinc-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile Hamburger Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-zinc-300 hover:text-[#FFB000] focus:outline-none transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFB000] via-[#D89400] to-amber-800 p-0.5 shadow-lg shadow-[#FFB000]/20 group-hover:shadow-[#FFB000]/40 transition-all">
              <div className="w-full h-full bg-[#050505] rounded-[10px] flex items-center justify-center">
                <Crown className="w-5 h-5 text-[#FFB000] group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-base sm:text-lg font-extrabold tracking-wider text-white uppercase group-hover:text-[#FFB000] transition-colors leading-tight">
                ROYAL PRIME
              </span>
              <span className="text-[9px] font-bold tracking-[0.3em] text-[#FFB000] uppercase">
                FASHION
              </span>
            </div>
          </a>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-6">
            {navItems.map((item, idx) => {
              const isCatActive = item.category && params.category === item.category;
              const isRouteActive = !item.category && route === item.path && !params.category;
              const isActive = isCatActive || isRouteActive;

              return (
                <button
                  key={idx}
                  onClick={() => navigateTo(item.path, item.category ? { category: item.category } : {})}
                  className={`text-xs font-bold tracking-wider uppercase transition-all relative py-1.5 ${
                    isActive
                      ? 'text-[#FFB000] border-b-2 border-[#FFB000]'
                      : 'text-zinc-300 hover:text-[#FFB000]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Quick Search Input */}
            <div className="relative hidden md:block">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Search baggy, cargos, hoodies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#111111] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-9 pr-4 py-2 rounded-xl focus:outline-none focus:border-[#FFB000] w-48 lg:w-60 transition-all"
                />
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
              </form>
            </div>

            {/* Mobile Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="md:hidden p-2 text-zinc-300 hover:text-[#FFB000] transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Icon */}
            <button
              onClick={() => navigateTo('wishlist')}
              className="relative p-2 text-zinc-300 hover:text-[#FFB000] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 bg-[#FFB000] text-black font-extrabold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              onClick={() => navigateTo('cart')}
              className="relative p-2 text-zinc-300 hover:text-[#FFB000] transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 bg-[#FFB000] text-black font-extrabold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-md shadow-[#FFB000]/40">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full text-zinc-300 hover:text-[#FFB000] transition-colors focus:outline-none"
              >
                {isLoggedIn ? (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#FFB000] to-[#D89400] text-black font-extrabold text-xs flex items-center justify-center shadow-md">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                ) : (
                  <UserIcon className="w-5 h-5" />
                )}
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-[#111111] border border-zinc-800 rounded-2xl shadow-2xl py-2 z-50 backdrop-blur-2xl"
                  onClick={() => setUserDropdownOpen(false)}
                >
                  {isLoggedIn ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-zinc-800/80">
                        <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Signed in as</p>
                        <p className="text-xs font-bold text-[#FFB000] truncate mt-0.5">{user?.name}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
                      </div>
                      <button
                        onClick={() => navigateTo('account')}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                      >
                        <UserCheck className="w-4 h-4 text-[#FFB000]" />
                        My Account
                      </button>
                      <button
                        onClick={() => navigateTo('orders')}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                      >
                        <Package className="w-4 h-4 text-[#FFB000]" />
                        My Orders & Tracking
                      </button>
                      <button
                        onClick={() => logout()}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-400 hover:bg-zinc-800/80 transition-colors border-t border-zinc-800/80 mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-2.5 border-b border-zinc-800/80">
                        <p className="text-xs font-extrabold text-[#FFB000] uppercase tracking-wider">
                          ROYAL PRIME CLUB
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Log in for express checkout & rewards.
                        </p>
                      </div>
                      <button
                        onClick={() => navigateTo('login')}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 hover:text-[#FFB000] transition-colors"
                      >
                        Member Log In
                      </button>
                      <button
                        onClick={() => navigateTo('register')}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 hover:text-[#FFB000] transition-colors"
                      >
                        Register Account
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Search Input for Mobile */}
      {searchOpen && (
        <div className="md:hidden px-4 py-3 bg-[#050505] border-b border-zinc-800">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search baggy, cargos, hoodies..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#111111] border border-zinc-800 text-sm text-white placeholder-zinc-500 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-[#FFB000]"
              autoFocus
            />
            <Search className="w-5 h-5 text-zinc-400 absolute left-3 top-3" />
          </form>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-[#080808] border-r border-zinc-800 h-full flex flex-col p-6 overflow-y-auto z-10">
            <div className="flex items-center justify-between pb-6 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Crown className="w-6 h-6 text-[#FFB000]" />
                <span className="font-display font-bold text-white text-base uppercase">
                  ROYAL PRIME
                </span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5 my-6">
              {navItems.map((item, i) => (
                <button
                  key={i}
                  onClick={() => {
                    navigateTo(item.path, item.category ? { category: item.category } : {});
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-between py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-[#FFB000] hover:bg-zinc-900 transition-colors"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-600" />
                </button>
              ))}
              <button
                onClick={() => {
                  navigateTo('wishlist');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-[#FFB000] hover:bg-zinc-900 transition-colors"
              >
                <span>WISHLIST</span>
                <ChevronRight className="w-4 h-4 text-zinc-600" />
              </button>
              <button
                onClick={() => {
                  navigateTo('account');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between py-3 px-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-[#FFB000] hover:bg-zinc-900 transition-colors"
              >
                <span>ACCOUNT</span>
                <ChevronRight className="w-4 h-4 text-zinc-600" />
              </button>
            </nav>

            <div className="mt-auto pt-6 border-t border-zinc-800 flex flex-col gap-3">
              {isLoggedIn ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#FFB000] text-black font-extrabold flex items-center justify-center">
                      {user?.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{user?.name}</p>
                      <p className="text-xs text-zinc-400">{user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigateTo('account');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-2.5 bg-[#111111] text-xs font-bold text-zinc-200 rounded-xl border border-zinc-800"
                  >
                    My Account
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-center py-2.5 text-xs font-bold text-red-400 hover:bg-zinc-900 rounded-xl"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      navigateTo('login');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 bg-[#111111] text-xs font-bold text-white rounded-xl border border-zinc-800"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('register');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 bg-[#FFB000] text-black text-xs font-extrabold rounded-xl"
                  >
                    Register
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
