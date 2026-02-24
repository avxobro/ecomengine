'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import { Store } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Truck, Lock, CreditCard, Apple, CheckCircle, ArrowRight, Sparkles, MapPin, Phone, ShieldCheck, Heart, ShoppingBag, Mail } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCcVisa,
  faCcMastercard,
  faApplePay,
  faGooglePay
} from '@fortawesome/free-brands-svg-icons';
import { calculateOrderVAT, formatVATRate } from '@/lib/vat';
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

interface Charity {
  id: string;
  name: string;
  description: string | null;
  percentage: number;
  charity_number: string | null;
  website_url: string | null;
  logo_url: string | null;
}

export default function CheckoutForm({ store, customer }: CheckoutFormProps) {
  const { items, totalAmount, clearCart } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selectedCharity, setSelectedCharity] = useState<string>('');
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

  useEffect(() => {
    const fetchCharities = async () => {
      try {
        const response = await fetch(`/api/charities?store=${store.slug}`);
        if (response.ok) {
          const data = await response.json();
          setCharities(data.charities);
        }
      } catch (error) {
        console.error('Error fetching charities:', error);
      }
    };
    fetchCharities();
  }, [store.slug]);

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

      if (selectedCharity) {
        localStorage.setItem('pending_charity_donation', selectedCharity);
      } else {
        localStorage.removeItem('pending_charity_donation');
      }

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

  const vatRate = store.vat_rate || 0;
  const itemsExVat = vatRate > 0 ? Math.round((itemsTotal / (1 + vatRate)) * 100) / 100 : itemsTotal;
  const itemsVat = Math.round((itemsTotal - itemsExVat) * 100) / 100;

  const selectedCharityData = charities.find(c => c.id === selectedCharity);
  const charityDonationAmount = selectedCharityData
    ? (itemsExVat * selectedCharityData.percentage) / 100
    : 0;

  return (
    <form onSubmit={handleSubmit} className="font-alan">
      {/* Promotion Bar for free shipping */}
      {amountNeededForFree > 0 && (
        <div className="mb-12 bg-[#FF4A5D]/10 border border-[#FF4A5D]/20 rounded-[32px] p-6 text-center animate-pulse">
          <p className="text-sm font-black text-[#FF4A5D] uppercase tracking-widest leading-loose">
            🚀 MISSION UPDATE: Add £{amountNeededForFree.toFixed(2)} to unlock FREE Standard Shipping!
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-white">
        {/* Left Columns - Form Sections */}
        <div className="lg:col-span-7 space-y-10">
          {/* Shipping Details */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-14 shadow-3xl">
            <div className="flex items-center gap-6 mb-12">
              <div className="bg-black p-5 rounded-2xl">
                <MapPin className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black text-white uppercase italic bubblo-heading">Drop <span className="text-[#93D1FD]">Zone</span></h2>
            </div>

            <div className="space-y-8">
              <div className="space-y-3">
                <Label htmlFor="full_name" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Full Identity</Label>
                <Input
                  id="full_name"
                  value={shippingAddress.full_name}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })}
                  required
                  className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] px-6"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="address_line1" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Primary Address</Label>
                <Input
                  id="address_line1"
                  value={shippingAddress.address_line1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })}
                  required
                  placeholder="Street and house number"
                  className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] px-6"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="address_line2" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Secondary Address (Optional)</Label>
                <Input
                  id="address_line2"
                  value={shippingAddress.address_line2}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                  placeholder="Suite, unit, etc."
                  className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white placeholder:text-white/10 focus:border-[#FF4A5D] px-6"
                />
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="city" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">City</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                    className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white focus:border-[#FF4A5D] px-6"
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="postcode" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Postcode</Label>
                  <Input
                    id="postcode"
                    value={shippingAddress.postcode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                    required
                    placeholder="SW1A 1AA"
                    className="h-16 text-lg rounded-3xl bg-black border-white/5 text-white focus:border-[#FF4A5D] px-6"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="phone" className="text-xs font-black text-white/40 uppercase tracking-[0.3em] ml-2">Comms Number</Label>
                <div className="relative">
                  <Phone className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-white/20" />
                  <Input
                    id="phone"
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    required
                    placeholder="+44 1234 567890"
                    className="h-16 pl-16 pr-8 text-lg rounded-3xl bg-black border-white/5 text-white focus:border-[#FF4A5D]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Methods */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-14 shadow-3xl">
            <div className="flex items-center gap-6 mb-12">
              <div className="bg-black p-5 rounded-2xl">
                <Truck className="h-8 w-8 text-[#FF4A5D]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black text-white uppercase italic bubblo-heading">Transport <span className="text-[#93D1FD]">Protocol</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Standard */}
              <div
                onClick={() => setShippingMethod('standard')}
                className={`relative p-8 rounded-[32px] border-2 cursor-pointer transition-all group ${shippingMethod === 'standard' ? 'border-[#FF4A5D] bg-[#FF4A5D]/5' : 'border-white/5 bg-black/40 hover:border-white/20'
                  }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <p className="text-xl font-black text-white uppercase italic">Standard</p>
                  <div className="text-right">
                    {qualifiesForFree ? (
                      <span className="text-[#93D1FD] font-black text-xs uppercase tracking-widest">FREE</span>
                    ) : (
                      <span className="text-white font-black text-xl bubblo-heading">£{SHIPPING_CONFIG.STANDARD_RATE.toFixed(2)}</span>
                    )}
                  </div>
                </div>
                <p className="text-white/40 text-sm font-bold italic uppercase tracking-tighter">2-3 Business Days Delivery</p>
              </div>

              {/* Next Day */}
              <div
                onClick={() => setShippingMethod('next_day')}
                className={`relative p-8 rounded-[32px] border-2 cursor-pointer transition-all group ${shippingMethod === 'next_day' ? 'border-[#93D1FD] bg-[#93D1FD]/5' : 'border-white/5 bg-black/40 hover:border-white/20'
                  }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <p className="text-xl font-black text-white uppercase italic">Ultra Fast</p>
                  <div className="text-right">
                    <span className="text-white font-black text-xl bubblo-heading">£{SHIPPING_CONFIG.NEXT_DAY_RATE.toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-[#93D1FD] text-sm font-black italic uppercase tracking-tighter">Next Day Arrival</p>
              </div>
            </div>
          </div>

          {/* Charity Support */}
          {charities.length > 0 && (
            <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-14 shadow-3xl">
              <div className="flex items-center gap-6 mb-12">
                <div className="bg-black p-5 rounded-2xl">
                  <Heart className="h-8 w-8 text-[#FF4A5D]" fill="currentColor" />
                </div>
                <h2 className="text-3xl font-black text-white uppercase italic bubblo-heading">Energy <span className="text-[#93D1FD]">Transfer</span></h2>
              </div>

              <p className="text-white/40 font-bold italic uppercase tracking-tighter mb-10 text-lg">Choose a priority sector to receive a portion of this transaction's energy.</p>

              <div className="space-y-4">
                <div
                  onClick={() => setSelectedCharity('')}
                  className={`p-6 rounded-[32px] border-2 cursor-pointer mb-4 transition-all ${selectedCharity === '' ? 'border-white/40 bg-white/5' : 'border-white/5 bg-black/40'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedCharity === '' ? 'border-[#93D1FD] bg-[#93D1FD]' : 'border-white/20'}`}>
                      {selectedCharity === '' && <div className="w-2 h-2 bg-black rounded-full" />}
                    </div>
                    <span className="text-sm font-black uppercase tracking-widest italic">No Transmission</span>
                  </div>
                </div>

                {charities.map((charity) => (
                  <div
                    key={charity.id}
                    onClick={() => setSelectedCharity(charity.id)}
                    className={`p-10 rounded-[40px] border-2 cursor-pointer transition-all relative overflow-hidden group ${selectedCharity === charity.id ? 'border-[#FF4A5D] bg-[#FF4A5D]/5' : 'border-white/5 bg-black/40 hover:border-white/20'
                      }`}
                  >
                    <div className="absolute top-0 right-0 p-8 text-6xl opacity-[0.02] italic font-black select-none group-hover:scale-110 transition-transform">{charity.percentage}%</div>
                    <div className="flex items-start gap-6 relative z-10">
                      <div className={`w-8 h-8 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all mt-1 ${selectedCharity === charity.id ? 'border-[#FF4A5D] bg-[#FF4A5D]' : 'border-white/20'}`}>
                        {selectedCharity === charity.id && <div className="w-2.5 h-2.5 bg-black rounded-full" />}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-black text-white uppercase italic mb-2">
                          {charity.name} <span className="text-[#FF4A5D] ml-2">+{charity.percentage}%</span>
                        </h3>
                        {charity.description && (
                          <p className="text-white/40 text-sm font-bold italic uppercase tracking-tighter leading-relaxed mb-4 line-clamp-2">{charity.description}</p>
                        )}
                        {selectedCharity === charity.id && (
                          <p className="text-xs font-black text-[#93D1FD] uppercase tracking-widest mt-4">Transmitting: £{charityDonationAmount.toFixed(2)}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Summary */}
        <div className="lg:col-span-5 space-y-10">
          <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-14 shadow-3xl sticky top-24">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-3xl font-black text-white uppercase italic bubblo-heading">Intel <span className="text-[#FF4A5D]">Brief</span></h2>
              <ShoppingBag className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
            </div>

            <div className="space-y-6 max-h-[30vh] overflow-y-auto pr-4 custom-scrollbar mb-10">
              {items.map((item, index) => (
                <div key={index} className="flex gap-6 items-center">
                  <div className="w-20 h-20 bg-black rounded-2xl overflow-hidden border border-white/5 flex-shrink-0">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">🫧</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-lg font-black text-white uppercase italic truncate">{item.name}</h4>
                    <p className="text-xs font-black text-white/30 truncate uppercase tracking-tighter mb-1">{item.variant_options}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-[#93D1FD] uppercase tracking-[0.2em]">{item.quantity} units</span>
                      <span className="text-lg font-black text-white bubblo-heading">£{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-10 border-t border-white/5 mb-10">
              <div className="flex justify-between text-white/40 font-black uppercase italic tracking-tighter">
                <span>Inventory Subtotal</span>
                <span className="text-white">£{itemsTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-white/40 font-black uppercase italic tracking-tighter">
                <span>Logistics ({shippingMethod === 'next_day' ? 'Fast' : 'Standard'})</span>
                <span className={shippingCost === 0 ? 'text-[#93D1FD]' : 'text-white'}>
                  {shippingCost === 0 ? 'WAVED' : `£${shippingTotal.toFixed(2)}`}
                </span>
              </div>
              {vatRate > 0 && (
                <div className="flex justify-between text-white/20 font-black uppercase italic tracking-tighter text-xs">
                  <span>Estimated VAT ({formatVATRate(vatRate)})</span>
                  <span>£{itemsVat.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-3xl font-black text-white bubblo-heading uppercase italic pt-4">
                <span>Final <span className="text-[#FF4A5D]">Total</span></span>
                <span className="text-[#FF4A5D]">£{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 p-6 bg-black/40 rounded-3xl border border-white/5 relative group cursor-pointer" onClick={() => setAgreedToTerms(!agreedToTerms)}>
                <div className={`w-6 h-6 rounded-lg border-2 flex-shrink-0 mt-1 transition-all flex items-center justify-center ${agreedToTerms ? 'bg-[#FF4A5D] border-[#FF4A5D]' : 'border-white/20'}`}>
                  {agreedToTerms && <CheckCircle className="h-4 w-4 text-black" strokeWidth={4} />}
                </div>
                <p className="text-[11px] font-bold text-white/40 uppercase tracking-tighter leading-relaxed">
                  Initialize access and agree to the <Link href="/terms-of-service" className="text-white hover:text-[#FF4A5D] underline transition-colors">Combat Systems Protocol</Link> and <Link href="/privacy" className="text-white hover:text-[#FF4A5D] underline transition-colors">Privacy Shield</Link>.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading || !agreedToTerms}
                className="w-full h-24 bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black rounded-[32px] font-black text-2xl shadow-[0_20px_60px_-15px_rgba(255,74,93,0.5)] transition-all flex items-center justify-center gap-4 group active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed uppercase italic"
              >
                {loading ? 'Initializing...' : (
                  <>
                    Authorize Trade
                    <ArrowRight className="h-8 w-8 group-hover:translate-x-3 transition-transform" strokeWidth={3} />
                  </>
                )}
              </button>
            </div>

            <div className="mt-12 text-center space-y-6">
              <div className="flex items-center justify-center gap-3 text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">
                <Lock className="h-4 w-4" />
                Stripe Encryption Active
              </div>
              <div className="flex items-center justify-center gap-6 opacity-30 invert grayscale">
                <FontAwesomeIcon icon={faCcVisa} className="h-8 w-auto" />
                <FontAwesomeIcon icon={faCcMastercard} className="h-8 w-auto" />
                <FontAwesomeIcon icon={faApplePay} className="h-8 w-auto" />
                <FontAwesomeIcon icon={faGooglePay} className="h-8 w-auto" />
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
