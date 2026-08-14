import React, { useState } from 'react';
import { UserCheck, MapPin, Package, LogOut, Edit3, Check, Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { formatOrderTimestamp } from '../lib/dateUtils';

export const AccountPage: React.FC = () => {
  const { user, logout, orders, updateAddress } = useAuth();
  const { navigateTo } = useNavigation();

  const [editingAddress, setEditingAddress] = useState(false);
  const defaultAddress = user?.addresses[0] || {
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  };

  const [addrForm, setAddrForm] = useState(defaultAddress);

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    updateAddress(addrForm);
    setEditingAddress(false);
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <Crown className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="font-display font-bold text-xl text-white uppercase">Member Account</h2>
        <p className="text-xs text-zinc-400">Please log in to manage your account and view orders.</p>
        <button
          onClick={() => navigateTo('login')}
          className="px-6 py-3 bg-amber-500 text-black font-bold text-xs uppercase rounded-xl"
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Account Header */}
      <div className="p-6 sm:p-8 bg-zinc-900/90 border border-zinc-800 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-black font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-xl text-white uppercase">{user.name}</h1>
              <span className="bg-amber-500/20 border border-amber-500/40 text-amber-400 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                VIP MEMBER
              </span>
            </div>
            <p className="text-xs text-zinc-400">{user.email} &bull; {user.phone}</p>
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            navigateTo('home');
          }}
          className="px-5 py-2.5 bg-zinc-950 border border-red-500/30 text-red-400 hover:bg-red-500/10 font-bold text-xs uppercase rounded-xl flex items-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Saved Delivery Address Box */}
        <div className="p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-4 h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h3 className="font-display font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              Default Address
            </h3>
            {!editingAddress && (
              <button
                onClick={() => setEditingAddress(true)}
                className="text-xs text-amber-400 hover:underline font-bold flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
            )}
          </div>

          {editingAddress ? (
            <form onSubmit={handleSaveAddress} className="space-y-3">
              <input
                type="text"
                value={addrForm.fullName}
                onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                placeholder="Full Name"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-2.5 rounded-xl"
              />
              <input
                type="text"
                value={addrForm.addressLine}
                onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
                placeholder="Address Line"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-2.5 rounded-xl"
              />
              <input
                type="tel"
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                value={addrForm.phone}
                onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                placeholder="Mobile Phone Number (10 digits)"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white p-2.5 rounded-xl"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  placeholder="City"
                  className="bg-zinc-950 border border-zinc-800 text-xs text-white p-2.5 rounded-xl"
                />
                <input
                  type="text"
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  placeholder="PIN Code"
                  className="bg-zinc-950 border border-zinc-800 text-xs text-white p-2.5 rounded-xl"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-2 bg-amber-500 text-black font-bold text-xs uppercase rounded-xl"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAddress(false)}
                  className="w-full py-2 bg-zinc-950 text-zinc-400 font-bold text-xs uppercase rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="text-xs text-zinc-300 space-y-1">
              <p className="font-bold text-white">{defaultAddress.fullName}</p>
              <p>{defaultAddress.addressLine}</p>
              <p>{defaultAddress.city}, {defaultAddress.state} - {defaultAddress.pincode}</p>
              <p className="text-zinc-500 pt-1">Phone: {defaultAddress.phone}</p>
            </div>
          )}
        </div>

        {/* Recent Orders Overview */}
        <div className="lg:col-span-2 p-6 bg-zinc-900/80 border border-zinc-800 rounded-3xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <h3 className="font-display font-extrabold text-sm text-white uppercase tracking-wider flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-400" />
              Recent Streetwear Orders
            </h3>
            <button
              onClick={() => navigateTo('orders')}
              className="text-xs text-amber-400 hover:underline font-bold"
            >
              View All Orders ({orders.length})
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-xs">
              No orders placed yet. Start shopping to build your streetwear wardrobe!
            </div>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 3).map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => navigateTo('order-details', { orderId: ord.id })}
                  className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 hover:border-amber-500/50 cursor-pointer transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-amber-400">{ord.id}</span>
                      <span className="text-[10px] bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded-full border border-zinc-800">
                        {formatOrderTimestamp(ord.createdAt || ord.date)}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {ord.items.length} Item{ord.items.length > 1 ? 's' : ''} &bull; {ord.paymentMethod}
                    </p>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="font-display font-extrabold text-sm text-white block">
                      &#8377;{ord.total.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] bg-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded-full uppercase">
                      {ord.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
