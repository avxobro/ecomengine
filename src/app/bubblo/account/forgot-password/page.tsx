'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FF4A5D] py-16 px-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading tracking-tight">
            Forgot Password?
          </h1>
          <p className="text-xl text-gray-600 font-medium font-alan">
            No worries! Enter your email and we'll send you a reset link 🫧
          </p>
        </div>

        {success ? (
          <div className="space-y-6">
            <div className="text-center p-6 bg-green-50 border-2 border-green-200 rounded-xl">
              <p className="text-lg font-bold text-green-800 mb-2">
                Check your email!
              </p>
              <p className="text-base text-green-700">
                If an account exists with that email, a password reset link has been sent.
                The link will expire in 1 hour.
              </p>
            </div>
            <div className="text-center">
              <Link 
                href={`/${storeid}/account/login`}
                className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline decoration-2 underline-offset-2 transition-colors"
              >
                Back to Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="email" className="text-lg font-black text-[#0F140A] uppercase font-alan">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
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
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>

            <div className="text-center pt-4">
              <p className="text-base text-gray-600 font-medium">
                Remember your password?{' '}
                <Link href={`/${storeid}/account/login`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline decoration-2 underline-offset-2 transition-colors">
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

