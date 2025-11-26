import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Package, TrendingUp, Users, Truck, CheckCircle, ArrowRight, Building2, Store as StoreIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

interface WholesalePageProps {
  params: Promise<{
    storeid: string;
  }>;
}

export async function generateMetadata({ params }: WholesalePageProps) {
  const { storeid } = await params;
  
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    return {};
  }

  const store: Store = storeResult.rows[0];

  return {
    title: `Wholesale - ${store.name}`,
    description: 'Partner with Bubblo. Stock the UK\'s favourite prebiotic soda in your store, café, or venue.',
  };
}

export default async function WholesalePage({ params }: WholesalePageProps) {
  const { storeid } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0 || storeid !== 'bubblo') {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-[#8BD2FC] py-24 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-[#FFEE3E] px-6 py-3 rounded-full mb-6 shadow-lg">
            <Building2 className="h-5 w-5 text-[#FF4A5D]" />
            <span className="text-sm font-black text-[#0F140A] uppercase tracking-wide">Wholesale Partnership</span>
          </div>
          
          <h1 className="text-6xl md:text-7xl font-black text-[#0F140A] mb-6 leading-tight bubblo-heading">
            Stock Bubblo in Your Venue
          </h1>
          
          <p className="text-2xl text-[#0F140A] font-bold leading-relaxed bubblo-font mb-8">
            Join the prebiotic revolution. Partner with the UK's fastest-growing gut-healthy soda brand.
          </p>

          <a 
            href="#enquiry-form"
            className="inline-flex items-center justify-center bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transition-all rounded-lg uppercase"
          >
            Get Started
            <ArrowRight className="ml-3 h-6 w-6" />
          </a>
        </div>

        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white"/>
          </svg>
        </div>
      </div>

      {/* Why Partner With Us */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4 bubblo-heading">
              Why Partner With Bubblo?
            </h2>
            <p className="text-xl text-[#0F140A] font-bold bubblo-font">
              We're not just another beverage brand
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-[#FFEE3E] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <TrendingUp className="h-12 w-12 text-[#FF4A5D]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 bubblo-font">High Margins</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                Competitive wholesale pricing with excellent profit margins for your business.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#8BD2FC] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="h-12 w-12 text-[#0F140A]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 bubblo-font">Flexible Ordering</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                Order as little or as much as you need. No minimum order requirements.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#FF4A5D] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 bubblo-font">Growing Demand</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                Customers are actively seeking healthier beverage options. Give them what they want.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-[#FFEE3E] w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Truck className="h-12 w-12 text-[#0F140A]" />
              </div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 bubblo-font">Fast Delivery</h3>
              <p className="text-[#0F140A] font-medium leading-relaxed">
                Quick turnaround times with reliable UK-wide delivery to keep your shelves stocked.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Perfect For Section */}
      <div className="py-20 bg-[#FFEE3E]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4 bubblo-heading">
              Perfect For
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="text-6xl mb-6 text-center">🏪</div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center bubblo-font">Retail Stores</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Convenience stores</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Health food shops</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Supermarkets</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Independent retailers</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="text-6xl mb-6 text-center">☕</div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center bubblo-font">Cafés & Restaurants</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Coffee shops</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Restaurants</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Juice bars</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Food trucks</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl hover:scale-105 transition-transform">
              <div className="text-6xl mb-6 text-center">🏋️</div>
              <h3 className="text-2xl font-black text-[#0F140A] mb-3 text-center bubblo-font">Fitness & Wellness</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Gyms & studios</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Yoga studios</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Wellness centers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D] mt-1 flex-shrink-0" />
                  <span className="text-[#0F140A] font-medium">Spas</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* What You Get */}
      <div className="py-20 bg-[#8BD2FC]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4 bubblo-heading">
              What You Get
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-2xl font-black text-[#0F140A] mb-6 bubblo-font">Partnership Benefits</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="bg-[#FFEE3E] rounded-full p-2 mt-1">
                      <CheckCircle className="h-5 w-5 text-[#FF4A5D]" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F140A]">Marketing Materials</p>
                      <p className="text-sm text-[#0F140A]">Free point-of-sale displays, posters, and shelf talkers</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="bg-[#FFEE3E] rounded-full p-2 mt-1">
                      <CheckCircle className="h-5 w-5 text-[#FF4A5D]" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F140A]">Dedicated Support</p>
                      <p className="text-sm text-[#0F140A]">Your own account manager to help you succeed</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="bg-[#FFEE3E] rounded-full p-2 mt-1">
                      <CheckCircle className="h-5 w-5 text-[#FF4A5D]" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F140A]">Social Media Features</p>
                      <p className="text-sm text-[#0F140A]">We'll feature your venue on our social channels</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-2xl font-black text-[#0F140A] mb-6 bubblo-font">Product Range</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="bg-[#FF4A5D] rounded-full p-2 mt-1">
                      <StoreIcon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F140A]">5 Delicious Flavours</p>
                      <p className="text-sm text-[#0F140A]">Strawberry, Mango, Blue Raspberry, Passion Fruit & more</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="bg-[#FF4A5D] rounded-full p-2 mt-1">
                      <Package className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F140A]">Multiple Pack Sizes</p>
                      <p className="text-sm text-[#0F140A]">4-packs and 12-packs available</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="bg-[#FF4A5D] rounded-full p-2 mt-1">
                      <CheckCircle className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0F140A]">Long Shelf Life</p>
                      <p className="text-sm text-[#0F140A]">12-month shelf life for optimal stock management</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Form */}
      <div id="enquiry-form" className="py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-black text-[#0F140A] mb-4 bubblo-heading">
              Get Started Today
            </h2>
            <p className="text-xl text-[#0F140A] font-bold bubblo-font">
              Fill in the form below and we'll be in touch within 24 hours
            </p>
          </div>

          <div className="bg-[#FFEE3E] rounded-3xl p-12 shadow-2xl">
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="firstName" className="block text-[#0F140A] font-black mb-2">
                    First Name *
                  </label>
                  <Input
                    id="firstName"
                    type="text"
                    required
                    className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
                    placeholder="John"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-[#0F140A] font-black mb-2">
                    Last Name *
                  </label>
                  <Input
                    id="lastName"
                    type="text"
                    required
                    className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
                    placeholder="Smith"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="businessName" className="block text-[#0F140A] font-black mb-2">
                  Business Name *
                </label>
                <Input
                  id="businessName"
                  type="text"
                  required
                  className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
                  placeholder="Your Awesome Business"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-[#0F140A] font-black mb-2">
                  Email Address *
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
                  placeholder="hello@yourbusiness.com"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-[#0F140A] font-black mb-2">
                  Phone Number *
                </label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
                  placeholder="07XXX XXX XXX"
                />
              </div>

              <div>
                <label htmlFor="businessType" className="block text-[#0F140A] font-black mb-2">
                  Business Type *
                </label>
                <select
                  id="businessType"
                  required
                  className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D]"
                >
                  <option value="">Select...</option>
                  <option value="retail">Retail Store</option>
                  <option value="cafe">Café / Coffee Shop</option>
                  <option value="restaurant">Restaurant</option>
                  <option value="gym">Gym / Fitness Studio</option>
                  <option value="hotel">Hotel</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-[#0F140A] font-black mb-2">
                  Additional Information
                </label>
                <Textarea
                  id="message"
                  rows={5}
                  className="w-full px-6 py-4 rounded-3xl border-2 border-[#0F140A] text-[#0F140A] font-bold bg-white focus:ring-2 focus:ring-[#FF4A5D] resize-none"
                  placeholder="Tell us about your business and how you'd like to work with Bubblo..."
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black text-xl py-8 rounded-full shadow-2xl hover:shadow-3xl transition-all"
              >
                Submit Enquiry
                <ArrowRight className="ml-3 h-6 w-6" />
              </Button>

              <p className="text-center text-sm text-[#0F140A] font-medium">
                We respect your privacy. Your information will never be shared.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

