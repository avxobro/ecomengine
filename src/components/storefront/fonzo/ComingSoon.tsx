'use client';

import { useState } from 'react';
import { ArrowRight, Zap, Clock, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface ComingSoonProps {
  storeId: string;
}

export default function ComingSoon({ storeId }: ComingSoonProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNotifyMe = async (e: React.FormEvent) => {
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
        toast.success('Thanks! We\'ll notify you when Fonzo launches! ⚡');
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
    <div className="min-h-screen bg-gradient-to-br from-[#FFFFFF] via-[#FFEE3E] to-[#FF4A5D] flex items-center justify-center px-4">
      <div className="max-w-4xl mx-auto text-center">
        {/* Main Content */}
        <div className="bg-white/95 backdrop-blur-sm border-4 border-[#0F140A] rounded-3xl p-8 md:p-12 shadow-2xl">
          {/* Logo/Brand */}
          <div className="mb-8">
            <h1 className="text-6xl md:text-8xl font-black text-[#0F140A] mb-4 bubblo-heading tracking-tighter">
              FONZO
            </h1>
            <div className="flex items-center justify-center gap-2 text-2xl md:text-3xl font-black text-[#FF4A5D] uppercase">
              <Zap className="h-8 w-8" />
              <span>Energy Drinks</span>
              <Zap className="h-8 w-8" />
            </div>
          </div>

          {/* Coming Soon Message */}
          <div className="mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Clock className="h-8 w-8 text-[#0F140A]" />
              <h2 className="text-3xl md:text-4xl font-black text-[#0F140A] uppercase bubblo-heading">
                Coming Soon
              </h2>
              <Clock className="h-8 w-8 text-[#0F140A]" />
            </div>
            
            <p className="text-xl md:text-2xl text-[#0F140A] font-bold mb-6">
              Get ready for the ultimate energy experience! 🚀
            </p>
            
            <p className="text-lg text-[#0F140A] font-medium max-w-2xl mx-auto">
              Fonzo is launching soon with premium energy drinks that will power your day. 
              Be the first to know when we go live and get exclusive early access!
            </p>
          </div>

          {/* Features Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#FFEE3E] border-2 border-[#0F140A] rounded-xl p-6">
              <Zap className="h-12 w-12 text-[#0F140A] mx-auto mb-3" />
              <h3 className="text-lg font-black text-[#0F140A] uppercase mb-2">Premium Energy</h3>
              <p className="text-sm font-medium text-[#0F140A]">High-quality ingredients for sustained energy</p>
            </div>
            
            <div className="bg-[#FFFFFF] border-2 border-[#0F140A] rounded-xl p-6">
              <Star className="h-12 w-12 text-[#0F140A] mx-auto mb-3" />
              <h3 className="text-lg font-black text-[#0F140A] uppercase mb-2">Amazing Flavors</h3>
              <p className="text-sm font-medium text-[#0F140A]">Unique taste combinations you'll love</p>
            </div>
            
            <div className="bg-[#FF4A5D] border-2 border-[#0F140A] rounded-xl p-6">
              <ArrowRight className="h-12 w-12 text-white mx-auto mb-3" />
              <h3 className="text-lg font-black text-white uppercase mb-2">Fast Delivery</h3>
              <p className="text-sm font-medium text-white">Quick shipping across the UK</p>
            </div>
          </div>

          {/* Email Signup */}
          <div className="bg-[#0F140A] rounded-2xl p-8 mb-6">
            <h3 className="text-2xl md:text-3xl font-black text-white uppercase mb-4 bubblo-heading">
              Get Notified First! ⚡
            </h3>
            <p className="text-white font-medium mb-6">
              Join our VIP list for exclusive early access and launch discounts
            </p>
            
            <form onSubmit={handleNotifyMe} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={loading}
                required
                className="flex-1 h-14 text-lg rounded-xl border-2 border-[#FFEE3E] bg-white text-[#0F140A] font-bold focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
              />
              <Button
                type="submit"
                disabled={loading}
                className="bg-[#FF4A5D] hover:bg-[#FFEE3E] hover:text-[#0F140A] text-white font-black px-8 py-4 h-14 text-lg rounded-xl shadow-xl hover:shadow-2xl transition-all uppercase"
              >
                {loading ? 'Subscribing...' : 'Notify Me'}
                {!loading && <ArrowRight className="ml-2 h-5 w-5" />}
              </Button>
            </form>
          </div>

          {/* Social Proof */}
          <div className="text-center">
            <p className="text-sm font-bold text-[#0F140A] mb-2">
              🔥 Join thousands waiting for Fonzo's launch!
            </p>
            <p className="text-xs font-medium text-[#0F140A] opacity-75">
              No spam, just energy drink updates and exclusive offers
            </p>
          </div>
        </div>

        {/* Bottom Text */}
        <p className="text-white font-black text-lg mt-8 drop-shadow-lg">
          Powered by the same team behind Bubblo 🫧
        </p>
      </div>
    </div>
  );
}