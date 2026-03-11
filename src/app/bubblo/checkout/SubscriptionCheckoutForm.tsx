'use client';

import { useState, useMemo, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Truck, RefreshCw, CheckCircle, Lock, ShieldCheck, ArrowRight, Sparkles, MapPin, Calendar, ShoppingBag } from 'lucide-react';
import { calculateShippingCost, qualifiesForFreeShipping, SHIPPING_CONFIG } from '@/lib/shipping-config';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCcVisa, faCcMastercard, faApplePay, faGooglePay } from '@fortawesome/free-brands-svg-icons';

interface SubscriptionCheckoutFormProps {
  store: Store;
  customer: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    default_shipping_address?: any;
  };
}

export default function SubscriptionCheckoutForm({ store, customer }: SubscriptionCheckoutFormProps) {
  const { items, totalAmount, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [intervalDays, setIntervalDays] = useState<number>(15);

  const [shippingAddress, setShippingAddress] = useState({
    full_name: customer.default_shipping_address?.full_name || customer.name,
    address_line1: customer.default_shipping_address?.address_line1 || '',
    address_line2: customer.default_shipping_address?.address_line2 || '',
    city: customer.default_shipping_address?.city || '',
    postcode: customer.default_shipping_address?.postcode || '',
    phone: customer.default_shipping_address?.phone || customer.phone || '',
  });

  const shippingCost = useMemo(() => {
    return calculateShippingCost(totalAmount, 'standard');
  }, [totalAmount]);

  const isFreeShipping = useMemo(() => {
    return qualifiesForFreeShipping(totalAmount);
  }, [totalAmount]);

  const totalWithShipping = totalAmount + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!shippingAddress.full_name || !shippingAddress.address_line1 ||
        !shippingAddress.city || !shippingAddress.postcode || !shippingAddress.phone) {
        throw new Error('Please fill in all required shipping address fields');
      }

      const response = await fetch('/api/subscriptions/create-from-cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: store.id,
          items: items.map(item => ({
            product_id: item.product_id,
            product_variant_id: item.product_variant_id,
            quantity: item.quantity,
            price: item.price,
          })),
          shipping_address: {
            ...shippingAddress,
            customer_id: customer.id,
          },
          interval_days: intervalDays,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create subscription');
      }

      const result = await response.json();

      if (result.checkout_url) {
        window.location.href = result.checkout_url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-20 bg-[#1a1f14] rounded-[56px] border border-white/5 shadow-3xl">
        <p className="text-2xl font-black text-white/20 mb-8 uppercase italic">Cart is Empty</p>
        <button onClick={() => router.push(`/bubblo`)} className="bg-[#FF4A5D] text-white px-12 py-5 rounded-full font-black uppercase italic shadow-2xl hover:scale-105 transition-all">
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="font-alan">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-12 items-start text-white text-left">
        {/* Left Column - Sections */}
        <div className="lg:col-span-7 space-y-6 md:space-y-10">

          {/* Delivery Address */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-3xl md:rounded-[48px] p-5 md:p-14 shadow-3xl">
            <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-12">
              <div className="bg-black p-3 md:p-5 rounded-2xl">
                <MapPin className="h-6 w-6 md:h-8 md:w-8 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h2 className="text-xl md:text-3xl font-black text-white uppercase italic bubblo-heading">Your <span className="text-[#93D1FD]">Address</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="full_name" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Full Name</Label>
                <Input id="full_name" value={shippingAddress.full_name} onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })} required className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-black border-white/5 text-white px-4 md:p-6 placeholder:text-white" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address_line1" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Address Line 1</Label>
                <Input id="address_line1" value={shippingAddress.address_line1} onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })} required className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-black border-white/5 text-white px-4 md:p-6 placeholder:text-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">City</Label>
                <Input id="city" value={shippingAddress.city} onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })} required className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-black border-white/5 text-white px-4 md:p-6 placeholder:text-white" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postcode" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Postcode</Label>
                <Input id="postcode" value={shippingAddress.postcode} onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })} required className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-black border-white/5 text-white px-4 md:p-6 placeholder:text-white" />
              </div>
            </div>
          </div>

          {/* Delivery Frequency */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-3xl md:rounded-[48px] p-5 md:p-14 shadow-3xl">
            <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-12">
              <div className="bg-black p-3 md:p-5 rounded-2xl">
                <Calendar className="h-6 w-6 md:h-8 md:w-8 text-[#FF4A5D]" strokeWidth={3} />
              </div>
              <h2 className="text-xl md:text-3xl font-black text-white uppercase italic bubblo-heading">Reorder <span className="text-[#FF4A5D]">Frequency</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
              <div
                onClick={() => setIntervalDays(15)}
                className={`p-5 md:p-8 rounded-2xl md:rounded-[32px] border-2 cursor-pointer transition-all ${intervalDays === 15 ? 'border-[#FF4A5D] bg-[#FF4A5D]/5' : 'border-white/5 bg-black/40'
                  }`}
              >
                <p className="text-base md:text-xl font-black text-white uppercase italic mb-1 md:mb-2">Every 15 Days</p>
                <p className="text-white/40 text-xs md:text-sm font-bold uppercase tracking-tighter">15 Day Interval</p>
              </div>
              <div
                onClick={() => setIntervalDays(30)}
                className={`p-5 md:p-8 rounded-2xl md:rounded-[32px] border-2 cursor-pointer transition-all ${intervalDays === 30 ? 'border-[#93D1FD] bg-[#93D1FD]/5' : 'border-white/5 bg-black/40'
                  }`}
              >
                <p className="text-base md:text-xl font-black text-white uppercase italic mb-1 md:mb-2">Every Month</p>
                <p className="text-white/40 text-xs md:text-sm font-bold uppercase tracking-tighter">30 Day Interval</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column - Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#1a1f14] border border-white/5 rounded-3xl md:rounded-[48px] p-5 md:p-14 shadow-3xl sticky top-24">
            <div className="flex items-center justify-between mb-6 md:mb-12">
              <h2 className="text-xl md:text-3xl font-black text-white uppercase italic bubblo-heading">Subscription <span className="text-[#FF4A5D]">Order</span></h2>
              <RefreshCw className="h-8 w-8 text-[#93D1FD] animate-spin-slow" />
            </div>

            <div className="space-y-6 mb-10 pb-10 border-b border-white/5 md:max-h-[25vh] md:overflow-y-auto md:pr-4 md:custom-scrollbar">
              {items.map((item, index) => (
                <div key={index} className="flex gap-6 items-center">
                  <div className="w-20 h-20 bg-black rounded-2xl overflow-hidden border border-white/5 flex-shrink-0">
                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white uppercase italic truncate w-full">{item.name}</h4>
                    <span className="text-[10px] font-black text-[#93D1FD] uppercase tracking-[0.2em]">{item.quantity} UNITS / PER ORDER</span>
                    <p className="text-lg font-black text-white bubblo-heading">£{(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 mb-10">
              <div className="flex justify-between text-white/40 uppercase italic font-black text-sm">
                <span>Subtotal / Month</span>
                <span className="text-white">£{totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white/40 uppercase italic font-black text-sm">
                <span>Delivery</span>
                <span className={isFreeShipping ? 'text-[#93D1FD]' : 'text-white'}>{isFreeShipping ? 'FREE' : `£${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-2xl font-black text-[#FF4A5D] bubblo-heading uppercase italic pt-6">
                <span>Total</span>
                <span>£{totalWithShipping.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-black/60 rounded-3xl p-6 border border-[#93D1FD]/20 mb-10">
              <div className="flex items-center gap-4 text-[#93D1FD] font-black uppercase italic text-xs mb-3">
                <ShieldCheck className="h-5 w-5" />
                Subscription Benefits
              </div>
              <ul className="space-y-2">
                <li className="text-[11px] font-bold text-white/30 uppercase tracking-tighter">• Automatic Deliveries Enabled</li>
                <li className="text-[11px] font-bold text-white/30 uppercase tracking-tighter">• 15% VIP Discount Applied</li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-24 bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black rounded-[32px] font-black text-2xl shadow-[0_20px_60px_-15px_rgba(255,74,93,0.5)] transition-all flex items-center justify-center gap-4 group active:scale-95 disabled:opacity-30 uppercase italic"
            >
              {loading ? 'Processing...' : (
                <>
                  Checkout
                  <ArrowRight className="h-8 w-8 group-hover:translate-x-3 transition-transform" strokeWidth={3} />
                </>
              )}
            </button>

            <div className="mt-12 text-center space-y-6">
              <div className="flex items-center justify-center gap-3 text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">
                <Lock className="h-4 w-4" />
                Secure Stripe Payment
              </div>
              <div className="flex items-center justify-center gap-6 opacity-40">
                <FontAwesomeIcon icon={faCcVisa} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faCcMastercard} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faApplePay} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faGooglePay} style={{ height: '2.5rem', width: 'auto' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
