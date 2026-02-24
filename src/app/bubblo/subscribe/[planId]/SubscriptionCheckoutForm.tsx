'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, CreditCard, Lock, CheckCircle, Sparkles, ArrowRight, Minus, Plus } from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  pack_size: number;
  interval_days: number;
  price: number;
  product_name: string;
  store_slug: string;
}

interface Customer {
  id: string;
  email: string;
  name: string;
  phone?: string;
  default_shipping_address?: any;
}

interface SubscriptionCheckoutFormProps {
  plan: SubscriptionPlan;
  customer: Customer;
}

export default function SubscriptionCheckoutForm({ plan, customer }: SubscriptionCheckoutFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [shippingAddress, setShippingAddress] = useState({
    full_name: customer.default_shipping_address?.full_name || customer.name,
    address_line1: customer.default_shipping_address?.address_line1 || '',
    address_line2: customer.default_shipping_address?.address_line2 || '',
    city: customer.default_shipping_address?.city || '',
    postcode: customer.default_shipping_address?.postcode || '',
    phone: customer.default_shipping_address?.phone || customer.phone || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!shippingAddress.full_name || !shippingAddress.address_line1 ||
        !shippingAddress.city || !shippingAddress.postcode || !shippingAddress.phone) {
        throw new Error('Please fill in all required shipping address fields');
      }

      const response = await fetch('/api/subscriptions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription_plan_id: plan.id,
          shipping_address: {
            ...shippingAddress,
            customer_id: customer.id,
          },
          quantity: quantity,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create subscription');
      }

      const result = await response.json();
      router.push(`/${plan.store_slug}/subscription-confirmation?subscription_id=${result.subscription_id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  const totalPrice = parseFloat(plan.price.toString()) * quantity;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column - Forms */}
        <div className="lg:col-span-7 space-y-10">
          {/* Subscription Selection Summary */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.03] italic font-black select-none">SUB</div>
            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center justify-between">
              <div>
                <h3 className="text-3xl font-black text-white mb-2 uppercase italic bubblo-heading">{plan.name}</h3>
                <p className="text-white/40 font-bold italic uppercase tracking-tighter">
                  {plan.pack_size}-pack of {plan.product_name} <br />every {plan.interval_days} days
                </p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <Label className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">Quantity</Label>
                <div className="flex items-center gap-6 bg-black p-2 rounded-full border border-white/5">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#FF4A5D] text-white flex items-center justify-center transition-all"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-2xl font-black italic bubblo-heading w-8 text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#93D1FD] text-white flex items-center justify-center transition-all"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-14 shadow-2xl">
            <div className="flex items-center gap-6 mb-12">
              <div className="bg-black p-5 rounded-2xl">
                <Truck className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black text-white uppercase italic bubblo-heading">Delivery <span className="text-[#93D1FD]">Details</span></h2>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <Label className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Full Name</Label>
                <Input
                  value={shippingAddress.full_name}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })}
                  required
                  className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] px-6"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Ship to address</Label>
                <Input
                  value={shippingAddress.address_line1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })}
                  required
                  placeholder="Street address"
                  className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] px-6"
                />
              </div>

              <Input
                value={shippingAddress.address_line2}
                onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                placeholder="Apartment, suite, etc. (optional)"
                className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] px-6"
              />

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">City</Label>
                  <Input
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                    className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] px-6"
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Postcode</Label>
                  <Input
                    value={shippingAddress.postcode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                    required
                    placeholder="SW1A 1AA"
                    className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] px-6"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Vibrate Phone</Label>
                <Input
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  required
                  placeholder="+44 1234 567890"
                  className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] focus:ring-[#FF4A5D] px-6"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Shadow Card */}
          <div className="bg-white text-black rounded-[48px] p-10 md:p-14 shadow-3xl">
            <div className="flex items-center gap-6 mb-8">
              <div className="bg-black p-5 rounded-2xl">
                <CreditCard className="h-8 w-8 text-[#FF4A5D]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black uppercase italic bubblo-heading">Payment <span className="text-[#FF4A5D]">Logic</span></h2>
            </div>
            <div className="flex flex-col md:flex-row gap-8 items-center justify-between">
              <div className="flex items-center gap-4">
                <Lock className="h-6 w-6 text-black/40" />
                <p className="text-lg font-black uppercase italic tracking-tighter">Secure checkout via Stripe</p>
              </div>
              <img src="/images/checkout/powered_by_stripe.png" alt="Stripe" className="h-8 grayscale brightness-0" />
            </div>
            <p className="text-xs font-black uppercase italic tracking-widest text-black/30 mt-8 leading-relaxed">
              By subscribing, you authorize us to charge your payment method for recurring deliveries. Cancel anytime in your account.
            </p>
          </div>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-32 space-y-8">
            <div className="bg-[#1a1f14] border border-white/5 rounded-[60px] p-10 shadow-3xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-10 text-9xl opacity-[0.02] italic font-black select-none">BILL</div>
              <h2 className="text-2xl font-black text-white mb-10 uppercase italic bubblo-heading tracking-widest">Order Summary</h2>

              <div className="space-y-6 pb-10 border-b border-white/5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xl font-black text-white uppercase italic">{plan.name}</p>
                    <p className="text-xs font-black text-white/30 uppercase tracking-[0.2em] mt-1">x{quantity} Subscriptions</p>
                  </div>
                  <span className="text-xl font-black text-white">£{parseFloat(plan.price.toString()).toFixed(2)}</span>
                </div>
              </div>

              <div className="pt-10 space-y-8">
                <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-xs font-black text-[#93D1FD] uppercase tracking-[0.4em]">Total Per Cycle</span>
                    <h3 className="text-5xl font-black text-white bubblo-heading italic leading-none">£{totalPrice.toFixed(2)}</h3>
                  </div>
                  <p className="text-xs font-black text-white/30 uppercase tracking-widest italic">{plan.interval_days} Day Cycle</p>
                </div>

                <div className="bg-black/40 border border-[#FF4A5D]/20 p-8 rounded-[32px] space-y-4">
                  <div className="flex items-center gap-4 mb-2">
                    <Sparkles className="h-5 w-5 text-[#FF4A5D]" />
                    <h4 className="text-sm font-black text-white uppercase tracking-widest italic">Subscription Perks</h4>
                  </div>
                  <ul className="space-y-2">
                    {[
                      "Skip or Pause Anytime",
                      "Automatic Drop Dispatch",
                      "Exclusive Club Access",
                      "Locked-in Energy Price"
                    ].map((text, i) => (
                      <li key={i} className="flex items-center gap-3 text-xs font-black uppercase italic text-white/40 tracking-tighter">
                        <CheckCircle className="h-3 w-3 text-[#FF4A5D]" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-24 bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black font-black text-3xl rounded-[32px] shadow-[0_20px_60px_-15px_rgba(255,74,93,0.5)] transition-all uppercase italic flex items-center justify-center gap-4 group active:scale-95"
                >
                  {loading ? 'Processing...' : (
                    <>
                      Subscribe Now
                      <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-center px-10 text-[10px] font-black uppercase tracking-[0.4em] text-white/20">
              Secured by banking-grade encryption protocols 🫧
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
