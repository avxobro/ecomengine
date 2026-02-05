'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

interface NewsletterProps {
  storeId: string;
}

export default function Newsletter({ storeId }: NewsletterProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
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
  }, []);

  if (isAuthenticated) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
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
        toast.success(data.message || 'Successfully subscribed! 🎉');
        setEmail('');
      } else {
        toast.error(data.error || 'Failed to subscribe');
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#e8e6ff] py-20">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <div className="text-6xl mb-6">🎉</div>
        <h2 className="text-5xl text-[#0F140A] mb-6 bubblo-heading uppercase">
          GET A DISCOUNT CODE
        </h2>
        <p className="text-xl text-[#0F140A] mb-8 font-bold font-alan">
          Get the latest discounts and offers delivered to your inbox
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            disabled={loading}
            required
            className="flex-1 px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:outline-none focus:ring-2 focus:ring-[#FF4A5D] disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black px-8 py-6 rounded-full shadow-xl hover:shadow-2xl transition-all uppercase disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center"
          >
            {loading ? 'Subscribing...' : 'Subscribe'}
            {!loading && <ArrowRight className="ml-2 h-5 w-5" />}
          </button>
        </form>
      </div>
    </div>
  );
}

