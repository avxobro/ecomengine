'use client';

import { useState } from 'react';
import { toast } from 'sonner';

interface NewsletterProps {
  storeId: string;
}

export default function Newsletter({ storeId }: NewsletterProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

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
    <div className="bg-[#FFEE3E] py-12">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h3 className="text-3xl font-black mb-2 text-[#0F140A] uppercase font-zalando">Stay Refreshed!</h3>
        <p className="text-[#0F140A] mb-6 font-bold font-alan">Get exclusive deals and new product alerts</p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            disabled={loading}
            required
            className="flex-1 px-4 py-3 rounded-full bg-white text-[#0F140A] placeholder:text-gray-500 focus:outline-none focus:ring-4 focus:ring-[#FF4A5D] font-medium shadow-md disabled:opacity-50"
          />
          <button 
            type="submit"
            disabled={loading}
            className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white px-8 py-3 rounded-full font-black transition-all duration-300 shadow-lg hover:shadow-xl uppercase disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
          >
            {loading ? 'Subscribing...' : 'Subscribe'}
          </button>
        </form>
      </div>
    </div>
  );
}

