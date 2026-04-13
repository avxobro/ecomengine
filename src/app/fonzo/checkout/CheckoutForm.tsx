'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import { Store } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Truck, Lock, CreditCard, Apple, CheckCircle, ArrowRight, Sparkles, MapPin, Phone, ShieldCheck, ShoppingBag, Mail } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCcVisa,
  faCcMastercard,
  faApplePay,
  faGooglePay
} from '@fortawesome/free-brands-svg-icons';

import { SHIPPING_CONFIG, calculateShippingCost, amountToFreeShipping, qualifiesForFreeShipping } from '@/lib/shipping-config';
import CheckoutCrossSell from './CheckoutCrossSell';

interface CheckoutFormProps {
  store: Store;
  customer: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    default_shipping_address?: any;
    default_billing_address?: any;
  };
}

export default function CheckoutForm({ store, customer }: CheckoutFormProps) {
  const { items, totalAmount, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'next_day'>('standard');

  const [shippingAddress, setShippingAddress] = useState({
    full_name: customer.default_shipping_address?.full_name || customer.name,
    address_line1: customer.default_shipping_address?.address_line1 || '',
    address_line2: customer.default_shipping_address?.address_line2 || '',
    city: customer.default_shipping_address?.city || '',
    postcode: customer.default_shipping_address?.postcode || '',
    phone: customer.default_shipping_address?.phone || customer.phone || '',
  });

  useEffect(() => {
    if (items.length === 0) {
      router.push(`/${store.slug}`);
    }
  }, [items, store.slug, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!shippingAddress.full_name || !shippingAddress.address_line1 ||
        !shippingAddress.city || !shippingAddress.postcode || !shippingAddress.phone) {
        throw new Error('Please fill in all required shipping address fields');
      }

      if (!agreedToTerms) {
        throw new Error('Please agree to the Terms of Service and Privacy Policy');
      }

      const response = await fetch('/api/checkout/create-stripe-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: store.id,
          items: items.map(item => ({
            product_id: item.product_id,
            product_variant_id: item.product_variant_id,
            quantity: item.quantity,
            price: item.price,
            variant_options: item.variant_options,
          })),
          shipping_address: {
            ...shippingAddress,
            customer_id: customer.id,
            shipping_method: shippingMethod,
          },
          success_url: `${window.location.origin}/${store.slug}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${window.location.origin}/${store.slug}/checkout`,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create checkout session');
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return null;
  }

  const shippingCost = calculateShippingCost(totalAmount, shippingMethod);
  const amountNeededForFree = amountToFreeShipping(totalAmount);
  const qualifiesForFree = qualifiesForFreeShipping(totalAmount);

  const itemsTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingTotal = shippingCost;
  const grandTotal = itemsTotal + shippingTotal;



  return (
    <form onSubmit={handleSubmit}>
      {/* Promotion Bar for free shipping */}
      {amountNeededForFree > 0 && (
        <div className="mb-12 bg-[#0066CC]/10 border border-[#0066CC]/20 rounded-[32px] p-6 text-center animate-pulse">
          <p className="text-sm fonzo-font text-[#0066CC] uppercase tracking-widest leading-loose">
            SHIPPING UPDATE: Add £{amountNeededForFree.toFixed(2)} to unlock FREE Standard Shipping!
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-12 items-start text-[#1a1a2e]">
        {/* Left Columns - Form Sections */}
        <div className="lg:col-span-7 space-y-6 md:space-y-10">
          {/* Shipping Details */}
          <div className="bg-white border border-gray-200 rounded-3xl md:rounded-[48px] p-5 md:p-14 shadow-sm">
            <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-12">
              <div className="bg-[#F0F2F5] p-3 md:p-5 rounded-2xl">
                <MapPin className="h-6 w-6 md:h-8 md:w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h2 className="text-xl md:text-3xl text-[#1a1a2e] uppercase fonzo-heading">Delivery <span className="text-[#0066CC]">Address</span></h2>
            </div>

            <div className="space-y-4 md:space-y-8">
              <div className="space-y-2">
                <Label htmlFor="full_name" className="text-xs fonzo-font text-gray-500 uppercase tracking-[0.3em] ml-2">Full Name</Label>
                <Input
                  id="full_name"
                  value={shippingAddress.full_name}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })}
                  required
                  className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] px-4 md:px-6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address_line1" className="text-xs fonzo-font text-gray-500 uppercase tracking-[0.3em] ml-2">Address Line 1</Label>
                <Input
                  id="address_line1"
                  value={shippingAddress.address_line1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })}
                  required
                  placeholder="Street and house number"
                  className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] px-4 md:px-6"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address_line2" className="text-xs fonzo-font text-gray-500 uppercase tracking-[0.3em] ml-2">Address Line 2 (Optional)</Label>
                <Input
                  id="address_line2"
                  value={shippingAddress.address_line2}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                  placeholder="Suite, unit, etc."
                  className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] px-4 md:px-6"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-xs fonzo-font text-gray-500 uppercase tracking-[0.3em] ml-2">City</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                    className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] px-4 md:px-6"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postcode" className="text-xs fonzo-font text-gray-500 uppercase tracking-[0.3em] ml-2">Postcode</Label>
                  <Input
                    id="postcode"
                    value={shippingAddress.postcode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                    required
                    placeholder="SW1A 1AA"
                    className="h-12 md:h-16 text-base md:text-lg rounded-2xl md:rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC] px-4 md:px-6"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-xs fonzo-font text-gray-500 uppercase tracking-[0.3em] ml-2">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    id="phone"
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    required
                    placeholder="+44 1234 567890"
                    className="h-12 md:h-16 pl-12 md:pl-16 pr-4 md:pr-8 text-base md:text-lg rounded-2xl md:rounded-3xl bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] placeholder:text-gray-400 focus:border-[#0066CC]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Methods */}
          <div className="bg-white border border-gray-200 rounded-3xl md:rounded-[48px] p-5 md:p-14 shadow-sm">
            <div className="flex items-center gap-4 md:gap-6 mb-6 md:mb-12">
              <div className="bg-[#F0F2F5] p-3 md:p-5 rounded-2xl">
                <Truck className="h-6 w-6 md:h-8 md:w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h2 className="text-xl md:text-3xl text-[#1a1a2e] uppercase fonzo-heading">Shipping <span className="text-[#0066CC]">Method</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
              {/* Standard */}
              <div
                onClick={() => setShippingMethod('standard')}
                className={`relative p-5 md:p-8 rounded-2xl md:rounded-[32px] border-2 cursor-pointer transition-all group ${shippingMethod === 'standard' ? 'border-[#0066CC] bg-[#0066CC]/5' : 'border-gray-200 bg-[#F0F2F5] hover:border-gray-300'
                  }`}
              >
                <div className="flex justify-between items-start mb-2 md:mb-4">
                  <p className="text-base md:text-xl fonzo-font text-[#1a1a2e] uppercase">Standard</p>
                  <div className="text-right">
                    {qualifiesForFree ? (
                      <span className="text-[#0066CC] fonzo-font text-xs uppercase tracking-widest">FREE</span>
                    ) : (
                      <span className="text-[#1a1a2e] fonzo-font text-base md:text-xl fonzo-heading">£{SHIPPING_CONFIG.STANDARD_RATE.toFixed(2)}</span>
                    )}
                  </div>
                </div>
                <p className="text-gray-500 text-xs md:text-sm fonzo-font uppercase tracking-tighter">2-3 Business Days Delivery</p>
              </div>

              {/* Next Day */}
              <div
                onClick={() => setShippingMethod('next_day')}
                className={`relative p-5 md:p-8 rounded-2xl md:rounded-[32px] border-2 cursor-pointer transition-all group ${shippingMethod === 'next_day' ? 'border-[#0066CC] bg-[#0066CC]/5' : 'border-gray-200 bg-[#F0F2F5] hover:border-gray-300'
                  }`}
              >
                <div className="flex justify-between items-start mb-2 md:mb-4">
                  <p className="text-base md:text-xl fonzo-font text-[#1a1a2e] uppercase">Next Day Delivery</p>
                  <div className="text-right">
                    <span className="text-[#1a1a2e] fonzo-font text-base md:text-xl fonzo-heading">£{SHIPPING_CONFIG.NEXT_DAY_RATE.toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-[#0066CC] text-xs md:text-sm fonzo-font uppercase tracking-tighter">Next Day Arrival</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column - Summary */}
        <div className="lg:col-span-5 space-y-6 md:space-y-10">
          <div className="bg-white border border-gray-200 rounded-3xl md:rounded-[48px] p-5 md:p-14 shadow-sm sticky top-24">
            <div className="flex items-center justify-between mb-6 md:mb-12">
              <h2 className="text-xl md:text-3xl text-[#1a1a2e] uppercase fonzo-heading">Order <span className="text-[#0066CC]">Summary</span></h2>
              <ShoppingBag className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
            </div>

            <div className="space-y-6 md:max-h-[30vh] md:overflow-y-auto md:pr-4 md:custom-scrollbar mb-10">
              {items.map((item, index) => (
                <div key={index} className="flex gap-6 items-center">
                  <div className="w-20 h-20 bg-[#F0F2F5] rounded-2xl overflow-hidden border border-gray-200 flex-shrink-0">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">🛒</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg fonzo-font text-[#1a1a2e] uppercase truncate">{item.name}</h4>
                    <p className="text-xs fonzo-font text-gray-400 truncate uppercase tracking-tighter mb-1">{item.variant_options}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] fonzo-font text-[#0066CC] uppercase tracking-[0.2em]">{item.quantity} units</span>
                      <span className="text-lg fonzo-font text-[#1a1a2e] fonzo-heading">£{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-10 border-t border-gray-200 mb-10">
              <div className="flex justify-between text-gray-500 fonzo-font uppercase tracking-tighter">
                <span>Subtotal</span>
                <span className="text-[#1a1a2e]">£{itemsTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500 fonzo-font uppercase tracking-tighter">
                <span>Shipping ({shippingMethod === 'next_day' ? 'Next Day' : 'Standard'})</span>
                <span className={shippingCost === 0 ? 'text-[#0066CC]' : 'text-[#1a1a2e]'}>
                  {shippingCost === 0 ? 'FREE' : `£${shippingTotal.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between text-3xl text-[#1a1a2e] fonzo-heading uppercase pt-4">
                <span>Order <span className="text-[#0066CC]">Total</span></span>
                <span className="text-[#0066CC]">£{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-6 bg-[#F0F2F5] rounded-3xl border border-gray-200 relative group cursor-pointer" onClick={() => setAgreedToTerms(!agreedToTerms)}>
                <div className={`w-6 h-6 rounded-lg border-2 flex-shrink-0 mt-1 transition-all flex items-center justify-center ${agreedToTerms ? 'bg-[#0066CC] border-[#0066CC]' : 'border-gray-300'}`}>
                  {agreedToTerms && <CheckCircle className="h-4 w-4 text-white" strokeWidth={4} />}
                </div>
                <p className="text-[11px] font-bold text-gray-500 uppercase leading-relaxed">
                  I agree to the <Link href="/terms-of-service" className="text-[#1a1a2e] hover:text-[#0066CC] underline transition-colors"> Terms</Link> and <Link href="/privacy" className="text-[#1a1a2e] hover:text-[#0066CC] underline transition-colors">Privacy Policy</Link>.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || !agreedToTerms}
                className="w-full h-24 bg-[#FFD000] hover:bg-[#0066CC] text-[#1a1a2e] hover:text-white rounded-[32px] fonzo-heading text-2xl shadow-[0_20px_60px_-15px_rgba(0,102,204,0.3)] transition-all flex items-center justify-center gap-4 group active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed uppercase"
              >
                {loading ? 'Initializing...' : (
                  <>
                    Pay Now
                    <ArrowRight className="h-8 w-8 group-hover:translate-x-3 transition-transform" strokeWidth={3} />
                  </>
                )}
              </button>
            </div>

            <div className="mt-12 text-center space-y-6">
              <div className="flex items-center justify-center gap-3 text-[10px] fonzo-font text-gray-400 uppercase tracking-[0.4em]">
                <Lock className="h-4 w-4" />
                Stripe Encryption Active
              </div>
              <div className="flex items-center justify-center gap-6 text-gray-400">
                <FontAwesomeIcon icon={faCcVisa} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faCcMastercard} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faApplePay} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faGooglePay} style={{ height: '2.5rem', width: 'auto' }} />
              </div>
            </div>

            {/* Cross Sell Section inside sidebar optionally or below */}
            <div className="mt-12">
              <CheckoutCrossSell storeSlug={store.slug} />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
