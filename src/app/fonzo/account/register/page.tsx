'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FcGoogle } from 'react-icons/fc';
import { ArrowRight, User, Mail, Lock, Phone } from 'lucide-react';

export default function CustomerRegisterPage() {
  const storeid = 'fonzo';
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
    <div className="min-h-screen bg-[#F0F2F5] text-[#1a1a2e] flex items-center justify-center pt-40 md:pt-36 pb-6 px-4 relative overflow-x-hidden">
      <div className="w-full max-w-xl bg-white rounded-3xl md:rounded-[48px] border border-gray-200 p-6 md:p-12 shadow-xl relative z-10 overflow-hidden group">
        <div className="text-center mb-6 md:mb-10">
          <div className="flex items-center justify-center gap-4 mb-3">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.4em] text-[10px]">Create Account</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-[#1a1a2e] mb-3 uppercase fonzo-heading leading-none">
            Join the <br /><span className="text-[#0066CC]">Fonzo Fam!</span>
          </h1>
          <p className="text-base text-gray-500 font-bold uppercase tracking-tighter">
            Create your account and discover sugar-free refreshment
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                window.location.href = `/api/account/auth/google/start?store=${storeid}&returnTo=/${storeid}/account/dashboard`;
              }}
              className="w-full h-18 py-5 text-sm font-black bg-[#F0F2F5] text-[#1a1a2e] rounded-[24px] shadow-md hover:bg-[#FFD000] transition-all flex items-center justify-center gap-4 uppercase"
            >
              <FcGoogle size={24} />
              Continue with Google
            </button>
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full h-px bg-gray-200"></div>
              </div>
              <span className="relative px-6 bg-white text-[10px] font-black text-gray-400 uppercase tracking-[0.4em]">Or signup with email</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="name" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Your name"
                    className="h-11 md:h-12 pl-12 pr-4 text-sm rounded-2xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="phone" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Phone</Label>
                <div className="relative">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+44 1234 567890"
                    className="h-11 md:h-12 pl-12 pr-4 text-sm rounded-2xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="email" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Email</Label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com"
                  className="h-11 md:h-12 pl-12 pr-4 text-sm rounded-2xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="password" className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] ml-2">Password</Label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-300" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Min 8 characters"
                  minLength={8}
                  className="h-11 md:h-12 pl-12 pr-4 text-sm rounded-2xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] transition-all"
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
            disabled={loading}
            className="w-full h-20 text-2xl font-black bg-[#FFD000] hover:bg-[#0066CC] text-[#1a1a2e] hover:text-white rounded-full shadow-lg transition-all uppercase flex items-center justify-center gap-4 group active:scale-95"
          >
            {loading ? 'Creating account...' : (
              <>
                Create Account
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
      </div>
    </div>
  );
}
