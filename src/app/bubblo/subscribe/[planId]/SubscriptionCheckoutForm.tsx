'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Truck, CreditCard, Lock, CheckCircle } from 'lucide-react';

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
      // Validate shipping address
      if (!shippingAddress.full_name || !shippingAddress.address_line1 || 
          !shippingAddress.city || !shippingAddress.postcode || !shippingAddress.phone) {
        throw new Error('Please fill in all required shipping address fields');
      }

      // Create subscription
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

      // Redirect to subscription confirmation
      router.push(`/${plan.store_slug}/subscription-confirmation?subscription_id=${result.subscription_id}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  const totalPrice = parseFloat(plan.price.toString()) * quantity;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Subscription Summary */}
          <Card className="border-4 border-[#FFEE3E] bg-white">
            <CardHeader className="bg-[#FFFFFF] border-b-4 border-[#0F140A]">
              <CardTitle className="text-[#0F140A] font-black uppercase bubblo-heading">
                Subscription Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="bg-[#FFEE3E] border-4 border-[#0F140A] p-4 rounded-xl">
                <h3 className="font-black text-lg text-[#0F140A] mb-2 uppercase">{plan.name}</h3>
                <p className="text-sm font-bold text-[#0F140A]">
                  {plan.pack_size}-Pack of {plan.product_name} delivered every {plan.interval_days} days
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max="10"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-24"
                />
                <p className="text-xs text-gray-600">
                  Subscribe to {quantity} {quantity === 1 ? 'subscription' : 'subscriptions'} ({quantity * plan.pack_size} cans per delivery)
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card className="border-4 border-[#FFEE3E] bg-white">
            <CardHeader className="bg-[#FFFFFF] border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-[#0F140A] font-black uppercase bubblo-heading">
                <Truck className="h-6 w-6" />
                Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name *</Label>
                <Input
                  id="full_name"
                  value={shippingAddress.full_name}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, full_name: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address_line1">Address Line 1 *</Label>
                <Input
                  id="address_line1"
                  value={shippingAddress.address_line1}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line1: e.target.value })}
                  required
                  placeholder="Street address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address_line2">Address Line 2</Label>
                <Input
                  id="address_line2"
                  value={shippingAddress.address_line2}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                  placeholder="Apartment, suite, etc. (optional)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="postcode">Postcode *</Label>
                  <Input
                    id="postcode"
                    value={shippingAddress.postcode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postcode: e.target.value })}
                    required
                    placeholder="SW1A 1AA"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={shippingAddress.phone}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                  required
                  placeholder="+44 1234 567890"
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card className="border-4 border-[#FF4A5D] bg-white">
            <CardHeader className="bg-[#FF4A5D] border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-white font-black uppercase bubblo-heading">
                <CreditCard className="h-6 w-6" />
                Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="bg-[#FFEE3E] border-4 border-[#0F140A] p-4 rounded-xl flex items-start gap-3">
                <Lock className="h-6 w-6 text-[#0F140A] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-black text-[#0F140A] uppercase">Secure Payment via Stripe</p>
                  <p className="text-xs font-bold text-[#0F140A]">
                    Your payment method will be securely stored by Stripe for recurring billing.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 border-4 border-[#0F140A] bg-white">
            <CardHeader className="bg-[#0F140A] border-b-4 border-[#FFEE3E]">
              <CardTitle className="text-white font-black uppercase bubblo-heading text-xl">Subscription Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-700">{plan.name}</span>
                  <span className="font-semibold">£{parseFloat(plan.price.toString()).toFixed(2)}</span>
                </div>
                {quantity > 1 && (
                  <div className="text-sm text-gray-600">
                    Quantity: {quantity}
                  </div>
                )}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-lg font-bold text-gray-900">
                  <span>Total per delivery</span>
                  <span>£{totalPrice.toFixed(2)}</span>
                </div>
                <p className="text-xs text-gray-500">
                  Billed every {plan.interval_days} days
                </p>
              </div>

              <div className="bg-[#FFEE3E] border-2 border-[#0F140A] p-4 rounded-xl space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#0F140A] flex-shrink-0 mt-0.5" />
                  <div className="text-xs font-bold text-[#0F140A]">
                    <p className="font-black uppercase mb-1">Subscription Benefits</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Automatic deliveries</li>
                      <li>Cancel anytime</li>
                      <li>Skip deliveries if needed</li>
                      <li>Exclusive subscriber pricing</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase py-6 text-lg transition-colors"
                disabled={loading}
              >
                {loading ? 'Processing...' : `Subscribe - £${totalPrice.toFixed(2)}/${plan.interval_days} days`}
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



