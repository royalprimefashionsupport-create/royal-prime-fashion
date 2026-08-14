import React, { useState } from 'react';
import { Crown, Lock, Mail, ArrowRight, Loader2, MessageCircle, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const { navigateTo } = useNavigation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigateTo('account');
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);

    const res = await loginWithGoogle();
    setGoogleLoading(false);

    if (res.success) {
      navigateTo('account');
    } else if (res.message) {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 bg-[#050505]">
      <div className="p-8 bg-[#111111] border border-zinc-800 rounded-3xl shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] flex items-center justify-center mx-auto mb-3 shadow-lg">
            <Crown className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-white uppercase tracking-wider">
            MEMBER LOGIN
          </h1>
          <p className="text-xs text-zinc-400">
            Sign in to access your order tracking, address book, and exclusive drops.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl text-center font-medium">
            {errorMsg}
          </div>
        )}

        {/* Continue with Google Button */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            className="w-full py-3.5 px-4 bg-[#050505] hover:bg-zinc-900 active:scale-[0.99] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-xl border border-zinc-700 hover:border-[#FFB000]/60 shadow-lg transition-all flex items-center justify-center gap-3 group"
          >
            {googleLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#FFB000]" />
                <span>AUTHENTICATING WITH GOOGLE...</span>
              </>
            ) : (
              <>
                {/* Official Google 'G' Logo */}
                <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span className="text-zinc-200 group-hover:text-[#FFB000] transition-colors">
                  Continue with Google
                </span>
              </>
            )}
          </button>

          <div className="relative flex items-center justify-center my-4">
            <div className="border-t border-zinc-800 w-full"></div>
            <span className="bg-[#111111] px-3 text-[10px] uppercase font-bold text-zinc-500 tracking-widest absolute">
              OR LOGIN WITH EMAIL
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-[#050505] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-[#FFB000]"
              />
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#050505] border border-zinc-800 text-xs text-white placeholder-zinc-500 pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-[#FFB000]"
              />
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="w-full py-3.5 bg-[#FFB000] hover:bg-[#D89400] active:scale-[0.99] disabled:opacity-50 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-[#FFB000]/20 transition-all flex items-center justify-center gap-2"
          >
            {loading ? 'Logging in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-zinc-800 space-y-4">
          {/* Member Concierge Support Buttons */}
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-center">
              MEMBER CONCIERGE SUPPORT (+91 9382861859)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://wa.me/919382861859"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 bg-[#050505] border border-emerald-500/40 text-emerald-400 hover:text-emerald-300 font-bold text-[11px] uppercase rounded-xl hover:bg-zinc-900 transition-all flex items-center justify-center gap-1.5 shadow-md group"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform shrink-0" />
                <span>WHATSAPP SUPPORT</span>
              </a>
              <a
                href="tel:+919382861859"
                className="py-2.5 px-3 bg-[#050505] border border-[#FFB000]/40 text-[#FFB000] hover:text-amber-300 font-bold text-[11px] uppercase rounded-xl hover:bg-zinc-900 transition-all flex items-center justify-center gap-1.5 shadow-md group"
              >
                <Phone className="w-3.5 h-3.5 text-[#FFB000] group-hover:scale-110 transition-transform shrink-0" />
                <span>CALL SUPPORT</span>
              </a>
            </div>
          </div>

          <p className="text-xs text-zinc-400 text-center">
            Don't have an account?{' '}
            <button
              onClick={() => navigateTo('register')}
              className="text-[#FFB000] hover:underline font-bold"
            >
              Register Now
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

