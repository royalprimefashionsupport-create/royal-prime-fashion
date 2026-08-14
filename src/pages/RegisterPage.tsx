import React, { useState } from 'react';
import { Crown, Lock, Mail, Phone, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { navigateTo } = useNavigation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Sanitize: strip non-numeric characters and cap at 10 digits
    const sanitized = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(sanitized);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Validate 10-digit Indian mobile phone number
    if (phone.length !== 10) {
      setErrorMsg('Mobile number must be exactly 10 digits.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    setLoading(true);

    const res = await register(name, email, phone, password);
    setLoading(false);

    if (res.success) {
      navigateTo('account');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 bg-zinc-900/90 border border-zinc-800 rounded-3xl shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
            <Crown className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-white uppercase tracking-wider">
            CREATE ACCOUNT
          </h1>
          <p className="text-xs text-zinc-400">
            Join the Royal Prime Club for 15% off your first order & VIP drop access.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">Full Name</label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Vikramaditya Sharma"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-amber-500"
              />
              <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-amber-500"
              />
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">Mobile Phone Number (10 Digits)</label>
            <div className="relative">
              <input
                type="tel"
                inputMode="numeric"
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
                value={phone}
                onChange={handlePhoneChange}
                placeholder="9876543210"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-amber-500"
              />
              <Phone className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">Create Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full bg-zinc-950 border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-amber-500"
              />
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Creating Account...' : 'Register Account'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-zinc-800 text-center">
          <p className="text-xs text-zinc-400">
            Already have an account?{' '}
            <button
              onClick={() => navigateTo('login')}
              className="text-amber-400 hover:underline font-bold"
            >
              Sign In Here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
