'use client';

import { useState, useMemo, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, RefreshCw, CheckCircle, Lock } from 'lucide-react';
import { calculateShippingCost, qualifiesForFreeShipping, SHIPPING_CONFIG } from '@/lib/shipping-config';

interface Charity {
  id: string;
  name: string;
  description: string | null;
  percentage: number;
  charity_number: string | null;
  website_url: string | null;
  logo_url: string | null;
}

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
  const [charities, setCharities] = useState<Charity[]>([]);
  const [selectedCharity, setSelectedCharity] = useState<string>('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'next_day'>('standard');
  const [intervalDays, setIntervalDays] = useState<number>(15);

  const [shippingAddress, setShippingAddress] = useState({
    full_name: customer.default_shipping_address?.full_name || customer.name,
    address_line1: customer.default_shipping_address?.address_line1 || '',
    address_line2: customer.default_shipping_address?.address_line2 || '',
    city: customer.default_shipping_address?.city || '',
    postcode: customer.default_shipping_address?.postcode || '',
    phone: customer.default_shipping_address?.phone || customer.phone || '',
  });

  // Fetch charities for this store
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

  // Calculate shipping cost
  const shippingCost = useMemo(() => {
    return calculateShippingCost(totalAmount, shippingMethod);
  }, [totalAmount, shippingMethod]);

  const isFreeShipping = useMemo(() => {
    return qualifiesForFreeShipping(totalAmount);
  }, [totalAmount]);

  const totalWithShipping = totalAmount + shippingCost;

  // Calculate charity donation
  const selectedCharityData = charities.find(c => c.id === selectedCharity);
  const charityDonationAmount = selectedCharityData 
    ? (totalAmount * selectedCharityData.percentage) / 100
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate shipping address
      if (!shippingAddress.full_name || !shippingAddress.address_line1 || 
          !shippingAddress.city || !shippingAddress.postcode || !shippingAddress.phone) {
        throw new Error('Please fill in all required shipping address fields');
      }
      
      // Create subscription checkout session via API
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

      // Redirect to Stripe Checkout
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
      <div className="text-center py-12">
        <p className="text-xl font-bold text-[#0F140A] mb-4">Your cart is empty</p>
        <Button onClick={() => router.push(`/${store.slug}`)}>
          Continue Shopping
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <Card className="border-4 border-[#FFEE3E] bg-white">
            <CardHeader className="border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-[#0F140A] font-black uppercase font-zalando text-xl">
                <Truck className="h-6 w-6" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-3">
                <Label htmlFor="full_name" className="text-lg font-black text-[#0F140A] uppercase">Full Name *</Label>
                <Input
                  id="full_name"
                  value={shippingAddress.full_name}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })}
                  required
                  className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="address_line1" className="text-lg font-black text-[#0F140A] uppercase">Address Line 1 *</Label>
                <Input
                  id="address_line1"
                  value={shippingAddress.address_line1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })}
                  required
                  placeholder="Street address"
                  className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="address_line2" className="text-lg font-black text-[#0F140A] uppercase">Address Line 2</Label>
                <Input
                  id="address_line2"
                  value={shippingAddress.address_line2}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                  placeholder="Apartment, suite, etc. (optional)"
                  className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="city" className="text-lg font-black text-[#0F140A] uppercase">City *</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                    className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="postcode" className="text-lg font-black text-[#0F140A] uppercase">Postcode *</Label>
                  <Input
                    id="postcode"
                    value={shippingAddress.postcode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                    required
                    placeholder="SW1A 1AA"
                    className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="phone" className="text-lg font-black text-[#0F140A] uppercase">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  required
                  placeholder="+44 1234 567890"
                  className="h-14 text-lg rounded-xl border-2 border-gray-200 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Shipping Method Selector */}
          <Card className="border-4 border-[#8BD2FC] bg-white">
            <CardHeader className="border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-[#0F140A] font-black uppercase font-zalando text-xl">
                <RefreshCw className="h-6 w-6" />
                Delivery Frequency
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-6">
              <p className="text-sm text-gray-600 font-medium mb-4">
                How often would you like to receive your order?
              </p>
              
              {/* 15 Days */}
              <div 
                className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  intervalDays === 15 
                    ? 'border-[#FF4A5D] bg-[#FFF5F6]' 
                    : 'border-gray-200 hover:border-[#8BD2FC]'
                }`}
                onClick={() => setIntervalDays(15)}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="interval_days"
                    value="15"
                    checked={intervalDays === 15}
                    onChange={() => setIntervalDays(15)}
                    className="w-5 h-5 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D]"
                  />
                  <div>
                    <p className="font-bold text-[#0F140A]">Every 15 Days</p>
                    <p className="text-sm text-gray-600">Fortnightly delivery</p>
                  </div>
                </div>
              </div>

              {/* 30 Days */}
              <div 
                className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  intervalDays === 30 
                    ? 'border-[#FF4A5D] bg-[#FFF5F6]' 
                    : 'border-gray-200 hover:border-[#8BD2FC]'
                }`}
                onClick={() => setIntervalDays(30)}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="interval_days"
                    value="30"
                    checked={intervalDays === 30}
                    onChange={() => setIntervalDays(30)}
                    className="w-5 h-5 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D]"
                  />
                  <div>
                    <p className="font-bold text-[#0F140A]">Every 30 Days</p>
                    <p className="text-sm text-gray-600">Monthly delivery</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Method Selector */}
          <Card className="border-4 border-[#8BD2FC] bg-white">
            <CardHeader className="border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-[#0F140A] font-black uppercase font-zalando text-xl">
                <Truck className="h-6 w-6" />
                Delivery Method
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-6">
              {/* Standard Delivery */}
              <div 
                className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  shippingMethod === 'standard' 
                    ? 'border-[#FF4A5D] bg-[#FFF5F6]' 
                    : 'border-gray-200 hover:border-[#8BD2FC]'
                }`}
                onClick={() => setShippingMethod('standard')}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping_method"
                    value="standard"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="w-5 h-5 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D]"
                  />
                  <div>
                    <p className="font-bold text-[#0F140A]">Standard Delivery</p>
                    <p className="text-sm text-gray-600">2 business days</p>
                  </div>
                </div>
                <div className="text-right">
                  {isFreeShipping ? (
                    <span className="font-black text-green-600 text-lg">FREE</span>
                  ) : (
                    <span className="font-bold text-[#0F140A]">£{SHIPPING_CONFIG.STANDARD_RATE.toFixed(2)}</span>
                  )}
                </div>
              </div>

              {/* Next Day Delivery */}
              <div 
                className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  shippingMethod === 'next_day' 
                    ? 'border-[#FF4A5D] bg-[#FFF5F6]' 
                    : 'border-gray-200 hover:border-[#8BD2FC]'
                }`}
                onClick={() => setShippingMethod('next_day')}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping_method"
                    value="next_day"
                    checked={shippingMethod === 'next_day'}
                    onChange={() => setShippingMethod('next_day')}
                    className="w-5 h-5 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D]"
                  />
                  <div>
                    <p className="font-bold text-[#0F140A]">Next Day Delivery</p>
                    <p className="text-sm text-gray-600">Order before 2pm for next day</p>
                  </div>
                </div>
                <div className="text-right">
                  {isFreeShipping ? (
                    <span className="font-black text-green-600 text-lg">FREE</span>
                  ) : (
                    <span className="font-bold text-[#0F140A]">£{SHIPPING_CONFIG.NEXT_DAY_RATE.toFixed(2)}</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charity Donation */}
          {charities.length > 0 && (
            <Card className="border-4 border-[#8BD2FC] bg-white">
              <CardHeader className="border-b-4 border-[#0F140A]">
                <CardTitle className="flex items-center gap-2 text-[#0F140A] font-black uppercase font-zalando text-xl">
                  <span className="text-2xl">💚</span>
                  Support a Charity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                <p className="text-sm text-gray-600 font-medium">
                  Choose a charity to support with your subscription. A percentage of each delivery will be donated.
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      id="no-charity"
                      name="charity"
                      value=""
                      checked={selectedCharity === ''}
                      onChange={(e) => setSelectedCharity(e.target.value)}
                      className="w-4 h-4 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D]"
                    />
                    <label htmlFor="no-charity" className="text-sm font-medium text-gray-700">
                      No donation this time
                    </label>
                  </div>
                  
                  {charities.map((charity) => (
                    <div key={charity.id} className="flex items-start space-x-3 p-3 border-2 border-gray-200 rounded-lg hover:border-[#8BD2FC] transition-colors">
                      <input
                        type="radio"
                        id={`charity-${charity.id}`}
                        name="charity"
                        value={charity.id}
                        checked={selectedCharity === charity.id}
                        onChange={(e) => setSelectedCharity(e.target.value)}
                        className="w-4 h-4 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D] mt-1"
                      />
                      <div className="flex-1">
                        <label htmlFor={`charity-${charity.id}`} className="block text-sm font-bold text-gray-900 cursor-pointer">
                          {charity.name}
                          <span className="ml-2 text-[#FF4A5D] font-black">
                            ({charity.percentage}% donation)
                          </span>
                        </label>
                        {charity.description && (
                          <p className="text-xs text-gray-600 mt-1">{charity.description}</p>
                        )}
                        {charity.charity_number && (
                          <p className="text-xs text-gray-500 mt-1">
                            Charity No: {charity.charity_number}
                          </p>
                        )}
                        {selectedCharity === charity.id && (
                          <p className="text-xs text-green-600 font-bold mt-2">
                            Donation per delivery: £{charityDonationAmount.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 border-4 border-[#0F140A] bg-white">
            <CardHeader className="border-b-4 border-[#0F140A]">
              <CardTitle className="text-[#0F140A] font-black uppercase font-zalando text-xl">
                Subscription Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              {/* Items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {items.map((item, index) => (
                  <div key={`${item.product_id}-${item.product_variant_id || index}`} className="flex gap-3">
                    <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">{item.name}</h4>
                      {item.variant_options && (
                        <p className="text-xs text-gray-600 font-medium">{item.variant_options}</p>
                      )}
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      <p className="text-sm font-semibold text-gray-800">
                        £{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal per delivery</span>
                  <span className="font-semibold">£{totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className={isFreeShipping ? 'font-bold text-green-600' : 'font-semibold'}>
                    {isFreeShipping ? 'FREE' : `£${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between text-lg font-bold text-gray-900">
                  <span>Total per delivery</span>
                  <span>£{totalWithShipping.toFixed(2)}</span>
                </div>
              </div>

              <div className="bg-[#FFEE3E] border-2 border-[#0F140A] rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#0F140A] flex-shrink-0 mt-0.5" />
                  <div className="text-xs font-bold text-[#0F140A]">
                    <p className="font-black uppercase mb-1">✨ Subscription Benefits</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>15% discount applied</li>
                      <li>Automatic deliveries</li>
                      <li>Cancel anytime</li>
                      <li>Manage from your account</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-blue-700 text-white font-black uppercase py-6 text-lg transition-colors flex items-center justify-center gap-2"
                disabled={loading}
              >
                {loading ? (
                  'Processing...'
                ) : (
                  <>
                    <RefreshCw className="h-5 w-5" />
                    CHECKOUT & PAY
                  </>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0F140A]">
                <Lock className="h-4 w-4" />
                <span>Secure checkout powered by Stripe</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
