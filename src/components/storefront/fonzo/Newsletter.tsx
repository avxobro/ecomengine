'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

interface NewsletterProps {
  storeId: string;
  onSuccess?: () => void;
  skipAuthCheck?: boolean;
}

export default function Newsletter({ storeId, onSuccess, skipAuthCheck = false }: NewsletterProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (skipAuthCheck) return;
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/account/auth/check');
        const data = await response.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        // ignore
      }
    };
    checkAuth();
  }, [skipAuthCheck]);

  if (isAuthenticated) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, storeId }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Successfully subscribed!');
        setEmail('');
        onSuccess?.();
      } else {
        toast.error(data.error || 'Subscription failed. Please try again.');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email address"
        disabled={loading}
        required
        className="flex-1 h-12 px-5 rounded-lg border border-white/20 bg-white/10 text-white font-medium text-sm focus:outline-none focus:border-[#FFD000] transition-all placeholder:text-white/40 fonzo-font"
      />
      <button
        type="submit"
        disabled={loading}
        className="h-12 bg-[#FFD000] text-[#002244] hover:bg-white font-bold px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 fonzo-font text-sm whitespace-nowrap active:scale-95"
      >
        {loading ? 'Subscribing...' : 'Subscribe'}
        {!loading && <ArrowRight className="h-4 w-4" strokeWidth={2.5} />}
      </button>
    </form>
  );
}
