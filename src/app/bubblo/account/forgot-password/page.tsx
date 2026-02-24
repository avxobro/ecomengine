'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const storeid = 'bubblo';
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch('/api/account/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send reset email');
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex items-start justify-center pt-48 pb-24 px-4 font-alan relative overflow-x-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-xl bg-[#1a1f14] rounded-[56px] border border-white/5 p-10 md:p-16 shadow-3xl relative z-10 overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.03] italic font-black select-none group-hover:scale-110 transition-transform duration-1000">RECOVER</div>

        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="h-6 w-6 text-[#93D1FD] animate-pulse" />
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-xs">Security Protocol</span>
            <Sparkles className="h-6 w-6 text-[#93D1FD] animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 uppercase italic bubblo-heading leading-none">
            Lost <br /><span className="text-[#FF4A5D]">Access?</span>
          </h1>
          <p className="text-xl text-white/40 font-bold italic uppercase tracking-tighter">
            No worries! Enter your email and we'll transmit a reset key 🫧
          </p>
        </div>

        {success ? (
          <div className="space-y-10">
            <div className="text-center p-10 bg-[#93D1FD]/5 border border-[#93D1FD]/20 rounded-[40px] relative overflow-hidden">
              <div className="flex justify-center mb-6">
                <CheckCircle className="h-16 w-16 text-[#93D1FD]" strokeWidth={2.5} />
              </div>
              <p className="text-2xl font-black text-white uppercase italic mb-4">
                Transmission Sent!
              </p>
              <p className="text-white/40 font-bold italic uppercase tracking-tighter leading-relaxed">
                If an account exists with that email, a secure reset link has been dispatched.
                The key will expire in 1 hour.
              </p>
            </div>
            <div className="text-center">
              <Link
                href={`/${storeid}/account/login`}
                className="inline-flex items-center gap-3 text-white hover:text-[#FF4A5D] font-black uppercase italic tracking-widest text-sm transition-colors group"
              >
                <ArrowLeft className="h-5 w-5 group-hover:-translate-x-2 transition-transform" />
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-3">
              <Label htmlFor="email" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Verified Identity</Label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  className="h-16 pl-16 pr-8 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] transition-all"
                />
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
              {loading ? 'Transmitting...' : (
                <>
                  Transmit Reset Key
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
                </>
              )}
            </button>

            <div className="text-center pt-8 border-t border-white/5">
              <p className="text-sm text-white/40 font-bold italic uppercase tracking-tighter">
                Remember your key?{' '}
                <Link href={`/${storeid}/account/login`} className="text-white hover:text-[#93D1FD] font-black underline decoration-[#93D1FD] underline-offset-4 transition-all">
                  Sign in here!
                </Link>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
