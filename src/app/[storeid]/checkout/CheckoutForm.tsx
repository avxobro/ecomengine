'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, Lock, Truck } from 'lucide-react';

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

  // Shipping information - pre-fill from saved address if available
  const [shippingAddress, setShippingAddress] = useState({
    full_name: customer.default_shipping_address?.full_name || customer.name,
    address_line1: customer.default_shipping_address?.address_line1 || '',
    address_line2: customer.default_shipping_address?.address_line2 || '',
    city: customer.default_shipping_address?.city || '',
    postcode: customer.default_shipping_address?.postcode || '',
    phone: customer.default_shipping_address?.phone || customer.phone || '',
  });

  // Payment information (mock)
  const [paymentInfo, setPaymentInfo] = useState({
    card_number: '',
    card_name: '',
    expiry_month: '',
    expiry_year: '',
    cvv: '',
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      router.push(`/${store.slug}`);
    }
  }, [items, store.slug, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id: store.id,
          customer_id: customer.id,
          items: items.map(item => ({
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
          })),
          shipping_address: shippingAddress,
          total_amount: totalAmount,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to place order');
      }

      const { order_number } = await response.json();

      // Clear cart and redirect to success page (hard redirect to prevent cart empty redirect)
      clearCart();
      window.location.href = `/${store.slug}/order-confirmation?order=${order_number}`;
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return null;
  }

  const shippingCost = totalAmount >= 30 ? 0 : 4.99;
  const finalTotal = totalAmount + shippingCost;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <Card className="border-4 border-[#FFEE3E] bg-white">
            <CardHeader className="bg-[#8BD2FC] border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-[#0F140A] font-black uppercase font-zalando">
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

          {/* Payment Information */}
          <Card className="border-4 border-[#FF4A5D] bg-white">
            <CardHeader className="bg-[#FF4A5D] border-b-4 border-[#0F140A]">
              <CardTitle className="flex items-center gap-2 text-white font-black uppercase font-zalando">
                <CreditCard className="h-6 w-6" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              <div className="bg-[#FFEE3E] border-4 border-[#0F140A] p-4 rounded-xl flex items-start gap-3">
                <Lock className="h-6 w-6 text-[#0F140A] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-black text-[#0F140A] uppercase">Secure Payment</p>
                  <p className="text-xs font-bold text-[#0F140A]">Your payment information is encrypted and secure</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="card_number">Card Number *</Label>
                <Input
                  id="card_number"
                  value={paymentInfo.card_number}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\s/g, '');
                    if (value.length <= 16 && /^\d*$/.test(value)) {
                      setPaymentInfo({ ...paymentInfo, card_number: value });
                    }
                  }}
                  required
                  placeholder="1234 5678 9012 3456"
                  maxLength={16}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="card_name">Cardholder Name *</Label>
                <Input
                  id="card_name"
                  value={paymentInfo.card_name}
                  onChange={(e) => setPaymentInfo({ ...paymentInfo, card_name: e.target.value })}
                  required
                  placeholder="Name on card"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry_month">Month *</Label>
                  <Input
                    id="expiry_month"
                    value={paymentInfo.expiry_month}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value.length <= 2 && /^\d*$/.test(value)) {
                        setPaymentInfo({ ...paymentInfo, expiry_month: value });
                      }
                    }}
                    required
                    placeholder="MM"
                    maxLength={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expiry_year">Year *</Label>
                  <Input
                    id="expiry_year"
                    value={paymentInfo.expiry_year}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value.length <= 2 && /^\d*$/.test(value)) {
                        setPaymentInfo({ ...paymentInfo, expiry_year: value });
                      }
                    }}
                    required
                    placeholder="YY"
                    maxLength={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV *</Label>
                  <Input
                    id="cvv"
                    value={paymentInfo.cvv}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value.length <= 3 && /^\d*$/.test(value)) {
                        setPaymentInfo({ ...paymentInfo, cvv: value });
                      }
                    }}
                    required
                    placeholder="123"
                    maxLength={3}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 border-4 border-[#0F140A] bg-white">
            <CardHeader className="bg-[#0F140A] border-b-4 border-[#FFEE3E]">
              <CardTitle className="text-white font-black uppercase font-zalando text-xl">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              {/* Items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.product_id} className="flex gap-3">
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
                  <span>Subtotal</span>
                  <span className="font-semibold">£{totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span className="font-semibold">
                    {shippingCost === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `£${shippingCost.toFixed(2)}`
                    )}
                  </span>
                </div>
                {totalAmount < 30 && (
                  <p className="text-xs text-gray-500">
                    Add £{(30 - totalAmount).toFixed(2)} more for free delivery
                  </p>
                )}
                <div className="border-t pt-2 flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>£{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Place Order Button */}
              <Button
                type="submit"
                className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase py-6 text-lg transition-colors"
                disabled={loading}
              >
                {loading ? 'Processing...' : `Place Order - £${finalTotal.toFixed(2)}`}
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

