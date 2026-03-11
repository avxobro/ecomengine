'use client';

import { useState, useEffect } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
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
      toast.error('Mission Failed: Invalid Email Signature');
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
        toast.success(data.message || 'Transmission Successful!');
        setEmail('');
        onSuccess?.();
      } else {
        toast.error(data.error || 'Transmission Blocked');
      }
    } catch (error) {
      toast.error('System Interference. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative flex flex-col gap-4">
        <div className="relative flex-1 group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ENTER EMAIL"
            disabled={loading}
            required
            className="w-full h-18 px-8 rounded-full border border-white/5 text-black font-black italic bg-[#93D1FD] focus:outline-none focus:border-[#FF4A5D] transition-all placeholder:text-black/40 uppercase tracking-widest text-lg"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="h-18 bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-black font-black px-12 rounded-full shadow-[0_15px_35px_-10px_rgba(255,74,93,0.4)] transition-all uppercase italic disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer inline-flex items-center justify-center gap-4 group active:scale-95 text-lg whitespace-nowrap"
        >
          {loading ? 'Transmitting...' : 'Subscribe'}
          {!loading && <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" strokeWidth={3} />}
        </button>
      </form>
    </div>
  );
}
