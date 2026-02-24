'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Lock, ArrowRight, ArrowLeft, CheckCircle, ShieldAlert } from 'lucide-react';

function ResetPasswordForm() {
  const storeid = 'bubblo';
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setError('Invalid reset link. Please request a new password reset.');
    } else {
      setTokenValid(true);
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }

    if (!token) {
      setError('Invalid reset token');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/account/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }

      setSuccess(true);
      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push(`/${storeid}/account/login`);
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (tokenValid === false) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-start justify-center pt-48 pb-24 px-4 font-alan relative overflow-x-hidden">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        </div>
        <div className="w-full max-w-xl bg-[#1a1f14] rounded-[56px] border border-white/5 p-16 shadow-3xl text-center relative z-10">
          <div className="flex justify-center mb-10">
            <ShieldAlert className="h-20 w-20 text-[#FF4A5D]" strokeWidth={2.5} />
          </div>
          <h1 className="text-4xl font-black text-white mb-6 uppercase italic bubblo-heading">Security Protocol Failed</h1>
          <p className="text-xl text-white/40 font-bold italic uppercase tracking-tighter mb-12">This reset link has been deactivated or has expired.</p>
          <Link
            href={`/${storeid}/account/forgot-password`}
            className="inline-flex items-center gap-3 text-white hover:text-[#FF4A5D] font-black underline decoration-[#FF4A5D] underline-offset-8 uppercase italic transition-all"
          >
            Request New Reset Key
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center py-20 px-4 font-alan overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>
        <div className="w-full max-w-xl bg-[#1a1f14] rounded-[56px] border border-white/5 p-16 shadow-3xl text-center relative z-10">
          <div className="flex justify-center mb-10">
            <CheckCircle className="h-24 w-24 text-[#93D1FD]" strokeWidth={2} />
          </div>
          <h1 className="text-5xl font-black text-white mb-6 uppercase italic bubblo-heading">Access Restored</h1>
          <p className="text-xl text-white/40 font-bold italic uppercase tracking-tighter mb-12">Your master key has been updated. Redirecting to terminal...</p>
          <Link
            href={`/${storeid}/account/login`}
            className="inline-flex items-center gap-3 text-[#93D1FD] font-black uppercase italic tracking-widest text-sm hover:text-white transition-colors"
          >
            Manual Override to Login
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-white flex items-start justify-center pt-48 pb-24 px-4 font-alan relative overflow-x-hidden">
      {/* Decorative Glows */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-xl bg-[#1a1f14] rounded-[56px] border border-white/5 p-10 md:p-16 shadow-3xl relative z-10 overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.03] italic font-black select-none group-hover:scale-110 transition-transform duration-1000">UPDATE</div>

        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="h-6 w-6 text-[#93D1FD] animate-pulse" />
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-xs">Security Update</span>
            <Sparkles className="h-6 w-6 text-[#93D1FD] animate-pulse" />
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 uppercase italic bubblo-heading leading-none">
            Reset <br /><span className="text-[#93D1FD]">Master Key</span>
          </h1>
          <p className="text-xl text-white/40 font-bold italic uppercase tracking-tighter">
            Choose a new secure sequence below 🫧
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-8">
            <div className="space-y-3">
              <Label htmlFor="password" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">New Access Key</Label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Min 8 characters"
                  minLength={8}
                  className="h-16 pl-16 pr-8 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#93D1FD] transition-all"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="confirmPassword" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Verify Key</Label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Repeat master key"
                  minLength={8}
                  className="h-16 pl-16 pr-8 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#93D1FD] transition-all"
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
            disabled={loading || !token}
            className="w-full h-20 text-2xl font-black bg-[#93D1FD] hover:bg-[#FF4A5D] text-black hover:text-white rounded-full shadow-[0_20px_50px_-15px_rgba(147,209,253,0.4)] transition-all uppercase italic flex items-center justify-center gap-4 group active:scale-95"
          >
            {loading ? 'Transmitting...' : (
              <>
                Update Access Key
                <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
              </>
            )}
          </button>

          <div className="text-center pt-8 border-t border-white/5">
            <Link
              href={`/${storeid}/account/login`}
              className="inline-flex items-center gap-3 text-white/40 hover:text-white font-black uppercase italic tracking-widest text-xs transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Abandon Reset
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center py-20 px-4 font-alan">
        <Sparkles className="h-12 w-12 text-[#93D1FD] animate-pulse" />
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
