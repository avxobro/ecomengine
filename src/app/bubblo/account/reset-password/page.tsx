'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
      <div className="min-h-[80vh] flex items-center justify-center bg-[#FF4A5D] py-16 px-4">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
          <div className="text-center">
            <h1 className="text-5xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading tracking-tight">
              Invalid Link
            </h1>
            <p className="text-xl text-gray-600 font-medium font-alan mb-6">
              This password reset link is invalid or has expired.
            </p>
            <Link 
              href={`/${storeid}/account/forgot-password`}
              className="inline-block text-[#FF4A5D] hover:text-[#0F140A] font-black underline decoration-2 underline-offset-2 transition-colors"
            >
              Request a new reset link
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#FF4A5D] py-16 px-4">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
          <div className="text-center">
            <h1 className="text-5xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading tracking-tight">
              Password Reset!
            </h1>
            <p className="text-xl text-gray-600 font-medium font-alan mb-6">
              Your password has been successfully reset. Redirecting to login...
            </p>
            <Link 
              href={`/${storeid}/account/login`}
              className="inline-block text-[#FF4A5D] hover:text-[#0F140A] font-black underline decoration-2 underline-offset-2 transition-colors"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FF4A5D] py-16 px-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading tracking-tight">
            Reset Password
          </h1>
          <p className="text-xl text-gray-600 font-medium font-alan">
            Enter your new password below 🫧
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="password" className="text-lg font-black text-[#0F140A] uppercase font-alan">
              New Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter new password (min 8 chars)"
              minLength={8}
              className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FFFFFF] focus:ring-[#FFFFFF] transition-all"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="confirmPassword" className="text-lg font-black text-[#0F140A] uppercase font-alan">
              Confirm Password
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm your new password"
              minLength={8}
              className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FFFFFF] focus:ring-[#FFFFFF] transition-all"
            />
          </div>

          {error && (
            <div className="text-base font-bold text-[#FF4A5D] bg-[#FF4A5D]/10 p-4 rounded-xl border-2 border-[#FF4A5D]">
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            className="w-full h-16 text-xl font-black bg-[#FF4A5D] hover:bg-[#0F140A] text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 uppercase font-alan" 
            disabled={loading || !token}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </Button>

          <div className="text-center pt-4">
            <Link 
              href={`/${storeid}/account/login`}
              className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline decoration-2 underline-offset-2 transition-colors"
            >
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
      <div className="min-h-[80vh] flex items-center justify-center bg-[#FF4A5D] py-16 px-4">
        <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
          <div className="text-center">
            <h1 className="text-5xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading tracking-tight">
              Loading...
            </h1>
          </div>
        </div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  );
}

