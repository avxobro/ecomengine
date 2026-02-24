import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Package, TrendingUp, Users, Truck, CheckCircle, ArrowRight, Building2, Store as StoreIcon, Star, Sparkles, Globe } from 'lucide-react';
import WholesaleForm from '@/components/storefront/bubblo/WholesaleForm';
import Link from 'next/link';

export async function generateMetadata() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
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

export default async function WholesalePage() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        {/* Cinematic Backdrop */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[70%] h-[70%] bg-[#FF4A5D]/10 rounded-full blur-[140px]"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[70%] h-[70%] bg-[#93D1FD]/10 rounded-full blur-[140px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Partnerships</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Stock <span className="text-[#FF4A5D]">Bubblo</span>
          </h1>
          <p className="text-xl md:text-3xl text-white/50 font-black uppercase tracking-widest italic max-w-3xl mx-auto leading-tight mb-12">
            Join the prebiotic revolution. Partner with the UK's fastest-growing gut-healthy soda brand.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <a
              href="#enquiry-form"
              className="inline-flex items-center justify-center bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-black font-black text-xl md:text-2xl px-10 py-5 md:px-16 md:py-8 shadow-[0_20px_60px_-15px_rgba(255,74,93,0.5)] transition-all rounded-full uppercase italic group active:scale-95"
            >
              Get Started
              <ArrowRight className="ml-4 h-6 w-6 md:h-8 md:w-8 group-hover:translate-x-2 transition-transform" strokeWidth={3} />
            </a>
          </div>
        </div>
      </div>

      {/* Why Partner With Us - Triple Values */}
      <div className="py-24 md:py-40 bg-[#000000] relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24 md:mb-32">
            <h2 className="text-4xl md:text-7xl font-black text-white mb-8 bubblo-heading uppercase italic leading-none">Why Partner <br /><span className="text-[#93D1FD]">With Us?</span></h2>
            <div className="w-24 h-2 bg-[#FF4A5D] mx-auto rounded-full mb-8"></div>
            <p className="text-white/30 text-xl font-black uppercase italic tracking-widest">More than just a beverage brand.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10">
            {[
              { icon: TrendingUp, color: "#FF4A5D", title: "High Margins", desc: "Competitive wholesale pricing with excellent profit margins built in." },
              { icon: Package, color: "#93D1FD", title: "Flex Ordering", desc: "Order as little or as much as you need. No insane minimums." },
              { icon: Users, color: "#FFFFFF", title: "Huge Demand", desc: "Customers are actively seeking healthy vibes. Catch the wave." },
              { icon: Globe, color: "#FF4A5D", title: "Fast Delivery", desc: "Quick turnaround times with reliable UK-wide pallet delivery." }
            ].map((item, i) => (
              <div key={i} className="group bg-[#1a1f14] border border-white/5 rounded-[48px] p-12 hover:border-white/20 transition-all duration-500 hover:-translate-y-3">
                <div className="bg-[#000000] w-20 h-20 rounded-3xl flex items-center justify-center mb-10 shadow-2xl group-hover:scale-110 transition-transform">
                  <item.icon className="h-10 w-10" style={{ color: item.color }} strokeWidth={3} />
                </div>
                <h3 className="text-2xl font-black text-white mb-6 uppercase italic bubblo-heading leading-tight">{item.title}</h3>
                <p className="text-white/40 font-bold italic leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Perfect For Grid */}
      <div className="py-24 md:py-40 bg-[#000000] border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-5xl md:text-8xl font-black text-white mb-24 bubblo-heading uppercase italic">Perfect <span className="text-[#FF4A5D]">For</span></h2>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { emoji: "🏪", title: "Retail Stores", items: ["Convenience stores", "Health shops", "Independent retailers"] },
              { emoji: "☕", title: "Cafés", items: ["Coffee bars", "Healthy eateries", "Juice bars"] },
              { emoji: "🏋️", title: "Wellness", items: ["Gyms & studios", "Yoga centers", "Corporate offices"] }
            ].map((cat, i) => (
              <div key={i} className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-12 shadow-2xl group hover:border-[#FF4A5D]/30 transition-all relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 text-8xl opacity-10 font-bold select-none group-hover:scale-125 transition-transform duration-1000">{cat.emoji}</div>
                <div className="relative z-10 text-left">
                  <h3 className="text-3xl font-black text-white mb-10 uppercase italic bubblo-heading">{cat.title}</h3>
                  <ul className="space-y-4">
                    {cat.items.map((item, j) => (
                      <li key={j} className="flex items-center gap-4">
                        <CheckCircle className="h-5 w-5 text-[#FF4A5D]" strokeWidth={3} />
                        <span className="text-white/50 font-black uppercase text-sm tracking-tighter italic">{item}</span>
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
      <div className="py-24 md:py-40 bg-[#000000] border-t border-white/5 relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="bg-[#1a1f14] rounded-[60px] p-12 md:p-20 border border-white/5 relative overflow-hidden shadow-3xl">
            <div className="absolute top-0 right-0 p-12 text-9xl opacity-[0.02] font-black italic select-none">WIN</div>
            <div className="grid md:grid-cols-2 gap-20">
              <div>
                <div className="bg-black w-20 h-20 rounded-3xl flex items-center justify-center mb-10">
                  <Sparkles className="h-10 w-10 text-[#FF4A5D]" />
                </div>
                <h3 className="text-3xl font-black text-white mb-8 uppercase italic bubblo-heading leading-tight">Growth Support</h3>
                <ul className="space-y-6">
                  {[
                    "Free Branding & POS Kits",
                    "Dedicated Account Manager",
                    "Social Media Spotlight"
                  ].map((text, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase italic tracking-tighter text-white/50">
                      <div className="w-2 h-2 rounded-full bg-[#FF4A5D]"></div>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="bg-black w-20 h-20 rounded-3xl flex items-center justify-center mb-10">
                  <Star className="h-10 w-10 text-[#93D1FD]" />
                </div>
                <h3 className="text-3xl font-black text-white mb-8 uppercase italic bubblo-heading leading-tight">The Inventory</h3>
                <ul className="space-y-6">
                  {[
                    "5 Massive Flavours",
                    "Multiple Pack Sizes",
                    "12-Month Shelf Life"
                  ].map((text, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase italic tracking-tighter text-white/50">
                      <div className="w-2 h-2 rounded-full bg-[#93D1FD]"></div>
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
      <div id="enquiry-form" className="py-24 md:py-40 bg-[#000000] relative">
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-7xl font-black text-white mb-8 bubblo-heading uppercase italic">Initiate <span className="text-[#FF4A5D]">Partnership</span></h2>
          <p className="text-white/30 text-xl font-black uppercase italic tracking-widest mb-20 max-w-2xl mx-auto">Fill in the grid below and we'll be in touch within 24 hours.</p>

          <div className="bg-[#1a1f14] p-10 md:p-16 rounded-[60px] border border-white/5 shadow-3xl text-left">
            <WholesaleForm storeSlug="bubblo" />
          </div>
        </div>
      </div>

      {/* Final Bottom CTA */}
      <div className="pb-32 text-center relative z-10">
        <Link
          href="/bubblo"
          className="inline-flex bg-white text-black hover:bg-[#93D1FD] px-10 py-5 md:px-16 md:py-8 rounded-full font-black text-xl md:text-2xl shadow-3xl transition-all flex items-center justify-center gap-4 md:gap-6 group active:scale-95 uppercase italic"
        >
          Back Home 🫧
          <ArrowRight className="h-6 w-6 md:h-8 md:w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
        </Link>
      </div>
    </div>
  );
}
