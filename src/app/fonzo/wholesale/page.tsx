import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Package, TrendingUp, Users, Truck, CheckCircle, ArrowRight, Building2, Store as StoreIcon, Star, Globe } from 'lucide-react';
import WholesaleForm from '@/components/storefront/fonzo/WholesaleForm';
import Link from 'next/link';

export async function generateMetadata() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    return {};
  }

  const store: Store = storeResult.rows[0];

  return {
    title: `Wholesale - ${store.name}`,
    description: 'Partner with Fonzo. Stock the UK\'s favourite sugar-free carbonated soft drink in your store, cafe, or venue.',
  };
}

export default async function WholesalePage() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#002244]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Partnerships</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Stock <span className="text-[#FFD000]">Fonzo</span>
          </h1>
          <p className="text-xl md:text-3xl text-white/60 font-black uppercase tracking-widest max-w-3xl mx-auto leading-tight mb-12">
            Partner with the UK's fastest-growing sugar-free soft drink brand.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a
              href="#enquiry-form"
              className="inline-flex items-center justify-center bg-[#FFD000] text-[#1a1a2e] hover:bg-white font-black text-xl md:text-2xl px-10 py-5 md:px-16 md:py-8 shadow-lg transition-all rounded-full uppercase group active:scale-95"
            >
              Get Started
              <ArrowRight className="ml-4 h-6 w-6 md:h-8 md:w-8 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
            </a>
          </div>
        </div>
      </div>

      {/* Why Partner With Us */}
      <div className="py-24 md:py-40 bg-[#F0F2F5] relative border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24 md:mb-32">
            <h2 className="text-4xl md:text-7xl font-black text-[#1a1a2e] mb-8 fonzo-heading uppercase leading-none">Why Partner <br /><span className="text-[#0066CC]">With Us?</span></h2>
            <div className="w-24 h-2 bg-[#0066CC] mx-auto rounded-full mb-8"></div>
            <p className="text-gray-500 text-xl font-black uppercase tracking-widest">More than just a beverage brand.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
            {[
              { icon: TrendingUp, color: "#0066CC", title: "High Margins", desc: "Competitive wholesale pricing with excellent profit margins built in." },
              { icon: Package, color: "#FFD000", title: "Flex Ordering", desc: "Order as little or as much as you need. No huge minimums." },
              { icon: Users, color: "#0066CC", title: "Huge Demand", desc: "Customers are actively seeking sugar-free refreshment. Meet the demand." },
              { icon: Globe, color: "#FFD000", title: "Fast Delivery", desc: "Quick turnaround times with reliable UK-wide pallet delivery." }
            ].map((item, i) => (
              <div key={i} className="group bg-white border border-gray-200 rounded-[48px] p-12 hover:border-[#0066CC]/30 transition-all duration-500 hover:-translate-y-3 shadow-md">
                <div className="bg-[#F0F2F5] w-20 h-20 rounded-3xl flex items-center justify-center mb-10 shadow-sm group-hover:scale-110 transition-transform">
                  <item.icon className="h-10 w-10" style={{ color: item.color }} strokeWidth={3} />
                </div>
                <h3 className="text-2xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading leading-tight">{item.title}</h3>
                <p className="text-gray-500 font-bold leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Perfect For Grid */}
      <div className="py-24 md:py-40 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-8xl font-black text-[#1a1a2e] mb-24 fonzo-heading uppercase">Perfect <span className="text-[#0066CC]">For</span></h2>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { emoji: "🏪", title: "Retail Stores", items: ["Convenience stores", "Health shops", "Independent retailers"] },
              { emoji: "☕", title: "Cafes & Eateries", items: ["Coffee bars", "Restaurants", "Juice bars"] },
              { emoji: "🏋️", title: "Wellness Venues", items: ["Gyms & studios", "Yoga centres", "Corporate offices"] }
            ].map((cat, i) => (
              <div key={i} className="bg-[#F0F2F5] border border-gray-200 rounded-[48px] p-12 shadow-md group hover:border-[#0066CC]/30 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 text-8xl opacity-10 font-bold select-none group-hover:scale-125 transition-transform duration-1000">{cat.emoji}</div>
                <div className="relative z-10 text-left">
                  <h3 className="text-3xl font-black text-[#1a1a2e] mb-10 uppercase fonzo-heading">{cat.title}</h3>
                  <ul className="space-y-4">
                    {cat.items.map((item, j) => (
                      <li key={j} className="flex items-center gap-4">
                        <CheckCircle className="h-5 w-5 text-[#0066CC]" strokeWidth={3} />
                        <span className="text-gray-600 font-black uppercase text-sm tracking-tighter">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Benefit Deep Dive */}
      <div className="py-24 md:py-40 bg-[#F0F2F5] border-t border-gray-200 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="bg-white rounded-[60px] p-12 md:p-20 border border-gray-200 relative overflow-hidden shadow-lg">
            <div className="grid md:grid-cols-2 gap-20">
              <div>
                <div className="bg-[#F0F2F5] w-20 h-20 rounded-3xl flex items-center justify-center mb-10">
                  <TrendingUp className="h-10 w-10 text-[#0066CC]" />
                </div>
                <h3 className="text-3xl font-black text-[#1a1a2e] mb-8 uppercase fonzo-heading leading-tight">Growth Support</h3>
                <ul className="space-y-6">
                  {[
                    "Free Branding & POS Kits",
                    "Dedicated Account Manager",
                    "Social Media Spotlight"
                  ].map((text, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase tracking-tighter text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-[#0066CC]"></div>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="bg-[#F0F2F5] w-20 h-20 rounded-3xl flex items-center justify-center mb-10">
                  <Star className="h-10 w-10 text-[#FFD000]" />
                </div>
                <h3 className="text-3xl font-black text-[#1a1a2e] mb-8 uppercase fonzo-heading leading-tight">The Range</h3>
                <ul className="space-y-6">
                  {[
                    "5 Bold Flavours",
                    "Multiple Pack Sizes",
                    "12-Month Shelf Life"
                  ].map((text, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase tracking-tighter text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-[#FFD000]"></div>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Form Area */}
      <div id="enquiry-form" className="py-24 md:py-40 bg-white relative">
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-7xl font-black text-[#1a1a2e] mb-8 fonzo-heading uppercase">Start Your <span className="text-[#0066CC]">Partnership</span></h2>
          <p className="text-gray-500 text-xl font-black uppercase tracking-widest mb-20 max-w-2xl mx-auto">Fill in the form below and we'll be in touch within 24 hours.</p>

          <div className="bg-[#F0F2F5] p-10 md:p-16 rounded-[60px] border border-gray-200 shadow-lg text-left">
            <WholesaleForm storeSlug="fonzo" />
          </div>
        </div>
      </div>

      {/* Final Bottom CTA */}
      <div className="pb-32 text-center relative z-10">
        <Link
          href="/fonzo"
          className="inline-flex bg-[#0066CC] text-white hover:bg-[#004999] px-10 py-5 md:px-16 md:py-8 rounded-full font-black text-xl md:text-2xl shadow-lg transition-all items-center justify-center gap-4 md:gap-6 group active:scale-95 uppercase"
        >
          Back Home
          <ArrowRight className="h-6 w-6 md:h-8 md:w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
        </Link>
      </div>
    </div>
  );
}
