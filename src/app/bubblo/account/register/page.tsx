'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FcGoogle } from 'react-icons/fc';

export default function CustomerRegisterPage() {
  const storeid = 'bubblo';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/account/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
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
    <div className="min-h-[80vh] flex items-center justify-center bg-[#FFFFFF] py-16 px-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl p-10">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-black text-[#0F140A] mb-3 uppercase bubblo-heading tracking-tight">
            Join the Bubblo Fam!
          </h1>
          <p className="text-xl text-gray-600 font-medium font-alan">
            Create your account and get refreshed 🫧✨
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Button
              type="button"
              onClick={() => {
                window.location.href = `/api/account/auth/google/start?store=${storeid}&returnTo=/${storeid}/account/dashboard`;
              }}
              className="w-full h-16 text-lg font-semibold bg-white text-[#0F140A] border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-center gap-3"
            >
              <FcGoogle size={24} />
              Sign up with Google
            </Button>
            <div className="text-center text-sm font-semibold text-gray-500">Or</div>
          </div>
          <div className="space-y-3">
            <Label htmlFor="name" className="text-lg font-black text-[#0F140A] uppercase font-alan">
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Your awesome name"
              className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all"
            />
          </div>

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
              className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="phone" className="text-lg font-black text-[#0F140A] uppercase font-alan">
              Phone <span className="text-gray-400 text-sm normal-case">(Optional)</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+44 1234 567890"
              className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="password" className="text-lg font-black text-[#0F140A] uppercase font-alan">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Make it strong! (min 8 chars)"
              minLength={8}
              className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] transition-all"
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
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>

          

          <div className="text-center pt-4">
            <p className="text-base text-gray-600 font-medium">
              Already have an account?{' '}
              <Link href={`/${storeid}/account/login`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline decoration-2 underline-offset-2 transition-colors">
                Sign in here!
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
