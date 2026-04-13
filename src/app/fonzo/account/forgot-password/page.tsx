'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const storeid = 'fonzo';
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
    <div className="min-h-screen bg-[#F0F2F5] text-[#1a1a2e] flex items-center justify-center pt-40 md:pt-36 pb-6 px-4 relative overflow-x-hidden">
      <div className="w-full max-w-xl bg-white rounded-3xl md:rounded-[48px] border border-gray-200 p-6 md:p-12 shadow-xl relative z-10 overflow-hidden group">
        <div className="text-center mb-6 md:mb-10">
          <div className="flex items-center justify-center gap-4 mb-3">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.4em] text-[10px]">Reset Password</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-[#1a1a2e] mb-3 uppercase fonzo-heading leading-none">
            Forgot <br /><span className="text-[#0066CC]">Password?</span>
          </h1>
          <p className="text-base text-gray-500 font-bold uppercase tracking-tighter">
            No worries! Enter your email and we'll send a reset link.
          </p>
        </div>

        {success ? (
          <div className="space-y-10">
            <div className="text-center p-10 bg-blue-50 border border-blue-200 rounded-[40px] relative overflow-hidden">
              <div className="flex justify-center mb-6">
                <CheckCircle className="h-16 w-16 text-[#0066CC]" strokeWidth={2.5} />
              </div>
              <p className="text-2xl font-black text-[#1a1a2e] uppercase mb-4">
                Email Sent!
              </p>
              <p className="text-gray-500 font-bold uppercase tracking-tighter leading-relaxed">
                If an account exists with that email, a reset link has been sent.
                The link will expire in 1 hour.
              </p>
            </div>
            <div className="text-center">
              <Link
                href={`/${storeid}/account/login`}
                className="inline-flex items-center gap-3 text-[#1a1a2e] hover:text-[#0066CC] font-black uppercase tracking-widest text-sm transition-colors group"
              >
                <ArrowLeft className="h-5 w-5 group-hover:-translate-x-2 transition-transform" />
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Your email</Label>
              <div className="relative">
                <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  className="h-12 md:h-14 pl-14 pr-6 text-base rounded-2xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
                />
              </div>
            </div>

            {error && (
              <div className="text-sm font-black text-red-600 bg-red-50 p-6 rounded-[24px] border border-red-200 uppercase">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-20 text-2xl font-black bg-[#0066CC] hover:bg-[#004999] text-white rounded-full shadow-lg transition-all uppercase flex items-center justify-center gap-4 group active:scale-95"
            >
              {loading ? 'Sending...' : (
                <>
                  Reset
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
                </>
              )}
            </button>

            <div className="text-center pt-8 border-t border-gray-200">
              <p className="text-sm text-gray-500 font-bold uppercase tracking-tighter">
                <Link href={`/${storeid}/account/login`} className="text-[#0066CC] hover:text-[#004999] font-black underline decoration-[#0066CC] underline-offset-4 transition-all">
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
