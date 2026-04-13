'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, ArrowRight, ArrowLeft, CheckCircle, ShieldAlert } from 'lucide-react';

function ResetPasswordForm() {
  const storeid = 'fonzo';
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
      <div className="min-h-screen bg-[#F0F2F5] text-[#1a1a2e] flex items-start justify-center pt-48 pb-24 px-4 relative overflow-x-hidden">
        <div className="w-full max-w-xl bg-white rounded-[56px] border border-gray-200 p-16 shadow-xl text-center relative z-10">
          <div className="flex justify-center mb-10">
            <ShieldAlert className="h-20 w-20 text-red-600" strokeWidth={2.5} />
          </div>
          <h1 className="text-4xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading">Invalid Reset Link</h1>
          <p className="text-xl text-gray-500 font-bold uppercase tracking-tighter mb-12">This reset link has expired or is invalid.</p>
          <Link
            href={`/${storeid}/account/forgot-password`}
            className="inline-flex items-center gap-3 text-[#0066CC] hover:text-[#004999] font-black underline decoration-[#0066CC] underline-offset-8 uppercase transition-all"
          >
            Request New Reset Link
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#F0F2F5] text-[#1a1a2e] flex items-center justify-center py-20 px-4 overflow-hidden relative">
        <div className="w-full max-w-xl bg-white rounded-[56px] border border-gray-200 p-16 shadow-xl text-center relative z-10">
          <div className="flex justify-center mb-10">
            <CheckCircle className="h-24 w-24 text-[#0066CC]" strokeWidth={2} />
          </div>
          <h1 className="text-5xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading">Password Updated</h1>
          <p className="text-xl text-gray-500 font-bold uppercase tracking-tighter mb-12">Your password has been updated. Redirecting to login...</p>
          <Link
            href={`/${storeid}/account/login`}
            className="inline-flex items-center gap-3 text-[#0066CC] font-black uppercase tracking-widest text-sm hover:text-[#004999] transition-colors"
          >
            Go to Login
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-[#1a1a2e] flex items-start justify-center pt-48 pb-24 px-4 relative overflow-x-hidden">
      <div className="w-full max-w-xl bg-white rounded-[56px] border border-gray-200 p-10 md:p-16 shadow-xl relative z-10 overflow-hidden group">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.4em] text-xs">Password Reset</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading leading-none">
            New <br /><span className="text-[#0066CC]">Password</span>
          </h1>
          <p className="text-xl text-gray-500 font-bold uppercase tracking-tighter">
            Choose a new secure password below.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-8">
            <div className="space-y-3">
              <Label htmlFor="password" className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">New Password</Label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Min 8 characters"
                  minLength={8}
                  className="h-16 pl-16 pr-8 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="confirmPassword" className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Confirm Password</Label>
              <div className="relative">
                <Lock className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-300" />
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Repeat password"
                  minLength={8}
                  className="h-16 pl-16 pr-8 text-lg rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="text-sm font-black text-red-600 bg-red-50 p-6 rounded-[24px] border border-red-200 uppercase">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full h-20 text-2xl font-black bg-[#0066CC] hover:bg-[#004999] text-white rounded-full shadow-lg transition-all uppercase flex items-center justify-center gap-4 group active:scale-95"
          >
            {loading ? 'Updating...' : (
              <>
                Update Password
                <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
              </>
            )}
          </button>

          <div className="text-center pt-8 border-t border-gray-200">
            <Link
              href={`/${storeid}/account/login`}
              className="inline-flex items-center gap-3 text-gray-400 hover:text-[#1a1a2e] font-black uppercase tracking-widest text-xs transition-colors group"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
              Back to Login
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
      <div className="min-h-screen bg-[#F0F2F5] text-[#1a1a2e] flex items-center justify-center py-20 px-4">
        <div className="h-12 w-12 border-4 border-[#0066CC] border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}
