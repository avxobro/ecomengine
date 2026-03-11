'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FcGoogle } from 'react-icons/fc';
import { Sparkles, ArrowRight, Lock, Mail } from 'lucide-react';

export default function CustomerLoginPage() {
  const storeid = 'bubblo';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/account/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Redirect to store-specific dashboard
      window.location.href = `/${storeid}/account/dashboard`;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center pt-40 md:pt-36 pb-6 px-4 font-alan relative overflow-x-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-xl bg-[#1a1f14] rounded-3xl md:rounded-[48px] border border-white/5 p-6 md:p-12 shadow-3xl relative z-10 overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.03] italic font-black select-none group-hover:scale-110 transition-transform duration-1000">LOGIN</div>

        <div className="text-center mb-6 md:mb-10">
          <div className="flex items-center justify-center gap-4 mb-3">
            <Sparkles className="h-5 w-5 text-[#93D1FD] animate-pulse" />
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-[10px]">Access Granted</span>
            <Sparkles className="h-5 w-5 text-[#93D1FD] animate-pulse" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-3 uppercase italic bubblo-heading leading-none">
            Welcome <br /><span className="text-[#FF4A5D]">Back!</span>
          </h1>
          <p className="text-base text-white/40 font-bold italic uppercase tracking-tighter">
            Sign in to your account and get refreshed 🫧
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                window.location.href = `/api/account/auth/google/start?store=${storeid}&returnTo=/${storeid}/account/dashboard`;
              }}
              className="w-full h-18 py-5 text-sm font-black bg-white text-black rounded-[24px] shadow-2xl hover:bg-[#93D1FD] transition-all flex items-center justify-center gap-4 uppercase italic"
            >
              <FcGoogle size={24} />
              Continue with Google
            </button>

            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full h-px bg-white/5"></div>
              </div>
              <span className="relative px-6 bg-[#1a1f14] text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">Secret Entrance</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-white text-white/40 uppercase tracking-[0.3em] ml-2">Email</Label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@mail.com"
                  className="h-12 md:h-14 pl-14 pr-6 text-base rounded-2xl bg-black border-white/5 text-white placeholder:text-white/40 focus:border-[#ffffff] transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Password</Label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter code"
                  className="h-12 md:h-14 pl-14 pr-6 text-base rounded-2xl bg-black border-white/5 text-white placeholder:text-white/40 focus:border-[#FF4A5D] transition-all"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="text-sm font-black text-[#FF4A5D] bg-[#FF4A5D]/5 p-6 rounded-[24px] border border-[#FF4A5D]/20 uppercase italic">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-20 text-2xl font-black bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black rounded-full shadow-[0_20px_50px_-15px_rgba(255,74,93,0.4)] transition-all uppercase italic flex items-center justify-center gap-4 group active:scale-95"
          >
            {loading ? 'Authenticating...' : (
              <>
                Login
                <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
              </>
            )}
          </button>

          <div className="flex flex-col gap-6 pt-4 text-center">
            <Link
              href={`/${storeid}/account/forgot-password`}
              className="text-xs text-white/30 hover:text-[#93D1FD] font-black uppercase tracking-widest transition-colors italic"
            >
              Forgot password?
            </Link>

            <div className="pt-6 border-t border-white/5">
              <p className="text-sm text-white/40 font-bold italic uppercase tracking-tighter">
                Not in the loop?{' '}
                <Link href={`/${storeid}/account/register`} className="text-white hover:text-[#FF4A5D] font-black underline decoration-[#FF4A5D] underline-offset-4 transition-all">
                  Create Account
                </Link>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
