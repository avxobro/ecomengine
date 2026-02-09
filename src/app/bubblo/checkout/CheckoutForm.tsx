'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';
import { Store } from '@/lib/types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Truck } from 'lucide-react';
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

  // Shipping information - pre-fill from saved address if available
  const [shippingAddress, setShippingAddress] = useState({
    full_name: customer.default_shipping_address?.full_name || customer.name,
    address_line1: customer.default_shipping_address?.address_line1 || '',
    address_line2: customer.default_shipping_address?.address_line2 || '',
    city: customer.default_shipping_address?.city || '',
    postcode: customer.default_shipping_address?.postcode || '',
    phone: customer.default_shipping_address?.phone || customer.phone || '',
  });

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      router.push(`/${store.slug}`);
    }
  }, [items, store.slug, router]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate shipping address
      if (!shippingAddress.full_name || !shippingAddress.address_line1 ||
        !shippingAddress.city || !shippingAddress.postcode || !shippingAddress.phone) {
        throw new Error('Please fill in all required shipping address fields');
      }

      // Validate terms agreement
      if (!agreedToTerms) {
        throw new Error('Please agree to the Terms of Service and Privacy Policy');
      }

      // Create Stripe Checkout Session
      // Note: success_url and cancel_url are now handled server-side to use Railway domain
      // The API will automatically route back to the correct custom domain after payment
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
            variant_options: item.variant_options, // Include variant options for Stripe display
          })),
          shipping_address: {
            ...shippingAddress,
            customer_id: customer.id,
          },

          // URLs are now handled server-side - these are kept for backward compatibility but ignored
          success_url: `${window.location.origin}/${store.slug}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${window.location.origin}/${store.slug}/checkout`,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create checkout session');
      }

      const { url } = await response.json();

      // Store charity selection in localStorage for post-checkout processing
      if (selectedCharity) {
        localStorage.setItem('pending_charity_donation', selectedCharity);
      } else {
        localStorage.removeItem('pending_charity_donation');
      }

      // Redirect to Stripe Checkout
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
  const freeShippingThreshold = SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD;
  const amountNeededForFree = amountToFreeShipping(totalAmount);
  const qualifiesForFree = qualifiesForFreeShipping(totalAmount);

  // Calculate VAT breakdown using reverse VAT (prices are VAT-inclusive)
  const itemsTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingTotal = shippingCost;
  const grandTotal = itemsTotal + shippingTotal;

  // Extract VAT from VAT-inclusive amounts
  const vatRate = store.vat_rate || 0;
  const itemsExVat = vatRate > 0 ? Math.round((itemsTotal / (1 + vatRate)) * 100) / 100 : itemsTotal;
  const itemsVat = Math.round((itemsTotal - itemsExVat) * 100) / 100;
  const shippingExVat = vatRate > 0 ? Math.round((shippingTotal / (1 + vatRate)) * 100) / 100 : shippingTotal;
  const shippingVat = Math.round((shippingTotal - shippingExVat) * 100) / 100;

  const vatBreakdown = {
    itemsSubtotal: itemsExVat,
    itemsVat: itemsVat,
    shippingSubtotal: shippingExVat,
    shippingVat: shippingVat,
    totalSubtotal: itemsExVat + shippingExVat,
    totalVat: itemsVat + shippingVat,
    grandTotal: grandTotal,
    vatRate: vatRate,
    isVatRegistered: vatRate > 0,
  };

  // Calculate charity donation (percentage of subtotal excluding VAT and shipping)
  const selectedCharityData = charities.find(c => c.id === selectedCharity);
  const charityDonationAmount = selectedCharityData
    ? (vatBreakdown.itemsSubtotal * selectedCharityData.percentage) / 100
    : 0;

  const finalTotal = vatBreakdown.grandTotal;

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <Card className="border border-gray-200 shadow-sm bg-white rounded-lg overflow-hidden py-0 gap-0">
            <CardHeader className="bg-[#FF4A5D] p-6 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-white font-black uppercase bubblo-heading text-lg">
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
                  className="h-11 text-base rounded-md border border-gray-300 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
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
                  className="h-11 text-base rounded-md border border-gray-300 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="address_line2" className="text-lg font-black text-[#0F140A] uppercase">Address Line 2</Label>
                <Input
                  id="address_line2"
                  value={shippingAddress.address_line2}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address_line2: e.target.value })}
                  placeholder="Apartment, suite, etc. (optional)"
                  className="h-11 text-base rounded-md border border-gray-300 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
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
                    className="h-11 text-base rounded-md border border-gray-300 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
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
                    className="h-11 text-base rounded-md border border-gray-300 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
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
                  className="h-11 text-base rounded-md border border-gray-300 focus:border-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Shipping Method Selector */}
          <Card className="border border-gray-200 shadow-sm bg-white rounded-lg overflow-hidden py-0 gap-0">
            <CardHeader className="bg-[#FF4A5D] p-6 rounded-t-lg">
              <CardTitle className="flex items-center gap-2 text-white font-black uppercase bubblo-heading text-lg">
                <Truck className="h-6 w-6" />
                Delivery Method
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-6">
              {/* Standard Delivery */}
              <div
                className={`flex flex-col justify-between p-4 border-2 rounded-xl cursor-pointer transition-all h-full ${shippingMethod === 'standard'
                  ? 'border-[#FF4A5D] bg-[#FFF5F6]'
                  : 'border-gray-200 hover:border-[#FFFFFF]'
                  }`}
                onClick={() => setShippingMethod('standard')}
              >
                <div className="flex items-start gap-3 w-full">
                  <input
                    type="radio"
                    name="shipping_method"
                    value="standard"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="w-5 h-5 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D] mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <p className="font-bold text-[#0F140A]">Standard</p>
                      <div>
                        {qualifiesForFree ? (
                          <span className="font-black text-green-600 text-base">FREE</span>
                        ) : (
                          <span className="font-bold text-[#0F140A] text-base">£{SHIPPING_CONFIG.STANDARD_RATE.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">2 business days</p>
                  </div>
                </div>
              </div>

              {/* Next Day Delivery */}
              <div
                className={`flex flex-col justify-between p-4 border-2 rounded-xl cursor-pointer transition-all h-full ${shippingMethod === 'next_day'
                  ? 'border-[#FF4A5D] bg-[#FFF5F6]'
                  : 'border-gray-200 hover:border-[#FFFFFF]'
                  }`}
                onClick={() => setShippingMethod('next_day')}
              >
                <div className="flex items-start gap-3 w-full">
                  <input
                    type="radio"
                    name="shipping_method"
                    value="next_day"
                    checked={shippingMethod === 'next_day'}
                    onChange={() => setShippingMethod('next_day')}
                    className="w-5 h-5 text-[#FF4A5D] border-2 border-gray-300 focus:ring-[#FF4A5D] mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <p className="font-bold text-[#0F140A]">Next Day</p>
                      <div>
                        {qualifiesForFree ? (
                          <span className="font-black text-green-600 text-base">FREE</span>
                        ) : (
                          <span className="font-bold text-[#0F140A] text-base">£{SHIPPING_CONFIG.NEXT_DAY_RATE.toFixed(2)}</span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">Order by 2pm</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charity Donation */}
          {charities.length > 0 && (
            <Card className="border border-gray-200 shadow-sm bg-white rounded-lg overflow-hidden py-0 gap-0">
              <CardHeader className="bg-[#FF4A5D] p-6 rounded-t-lg">
                <CardTitle className="flex items-center gap-2 text-white font-black uppercase bubblo-heading text-lg">
                  <span className="text-2xl">💚</span>
                  Support a Charity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                <p className="text-sm text-gray-600 font-medium">
                  Choose a charity to support with your purchase. A percentage of your subtotal will be donated.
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
                    <div key={charity.id} className="flex items-start space-x-3 p-3 border-2 border-gray-200 rounded-lg hover:border-[#FFFFFF] transition-colors">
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
                            Donation: £{charityDonationAmount.toFixed(2)} from your subtotal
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
          <CheckoutCrossSell storeSlug={store.slug} />
          <Card className="sticky top-24 border border-gray-200 shadow-sm bg-white rounded-lg overflow-hidden py-0 gap-0">
            <CardHeader className="bg-[#FF4A5D] p-6 rounded-t-lg">
              <CardTitle className="text-white font-black uppercase bubblo-heading text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              {/* Items */}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {items.map((item, index) => (
                  <div key={item.product_variant_id ? `${item.product_id}-${item.product_variant_id}` : `${item.product_id}-${index}`} className="flex gap-3">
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
                  <span>Subtotal</span>
                  <span className="font-semibold">£{itemsTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping ({shippingMethod === 'next_day' ? 'Next Day' : 'Standard'})</span>
                  <span className="font-semibold">
                    {shippingCost === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `£${shippingTotal.toFixed(2)}`
                    )}
                  </span>
                </div>

                {amountNeededForFree > 0 && (
                  <div className="bg-[#FF4A5D] border-2 border-white rounded-lg p-3 text-center">
                    <p className="text-sm font-black text-white uppercase">
                      🚚 Add £{amountNeededForFree.toFixed(2)} more for FREE delivery!
                    </p>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span>£{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  required
                  className="mt-1 h-5 w-5 rounded border-2 border-[#0F140A] text-[#FF4A5D] focus:ring-[#FF4A5D]"
                />
                <label htmlFor="terms" className="text-sm text-[#0F140A] font-medium">
                  I agree to the{' '}
                  <Link href={`/${store.slug}/terms-of-service`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline">
                    Terms of Service
                  </Link>
                  {' '}and{' '}
                  <Link href={`/${store.slug}/privacy`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black underline">
                    Privacy Policy
                  </Link>
                  {' '}*
                </label>
              </div>

              {/* Place Order Button */}
              <Button
                type="submit"
                className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase py-6 text-lg transition-colors"
                disabled={loading || !agreedToTerms}
              >
                {loading ? 'Processing...' : `Place Order - £${finalTotal.toFixed(2)}`}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0F140A]">
                <Lock className="h-4 w-4" />
                <span>Secure checkout powered by Stripe</span>
              </div>

              {/* Payment Methods */}
              <div className="flex items-center justify-center gap-4 pt-2">
                <div className="p-2 border border-gray-300 rounded">
                  <FontAwesomeIcon icon={faCcVisa} style={{ fontSize: '2rem' }} className="text-blue-600" />
                </div>
                <div className="p-2 border border-gray-300 rounded">
                  <FontAwesomeIcon icon={faCcMastercard} style={{ fontSize: '2rem' }} className="text-red-500" />
                </div>
                <div className="p-2 border border-gray-300 rounded">
                  <FontAwesomeIcon icon={faApplePay} style={{ fontSize: '2rem' }} className="text-gray-800" />
                </div>
                <div className="p-2 border border-gray-300 rounded">
                  <FontAwesomeIcon icon={faGooglePay} style={{ fontSize: '2rem' }} className="text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

