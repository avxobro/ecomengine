import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Heart, Leaf, Zap, CheckCircle, ArrowRight, ShieldCheck, Droplet, Star, XCircle } from 'lucide-react';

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
    title: `Why Fonzo? - ${store.name}`,
    description: 'Discover why Fonzo is the smart choice for sugar-free refreshment with bold flavour and zero compromise.',
  };
}

export default async function WhyFonzoPage() {
  // Get hostname for basePath
  const headersList = await headers();
  const forwardedHost = headersList.get('x-forwarded-host');
  const host = forwardedHost || headersList.get('host') || '';
  const hostname = host.split(':')[0].toLowerCase();

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];
  const basePath = getStoreBasePath('fonzo', hostname);

  // Fetch first category for dynamic links
  const categoriesResult = await pool.query(
    'SELECT slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name LIMIT 1',
    [store.id]
  );
  const firstCategorySlug = categoriesResult.rows[0]?.slug || 'drinks';

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#002244]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">The Smart Choice</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Why <span className="text-[#FFD000]">Fonzo?</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto leading-tight">
            Zero sugar, big flavour. Refreshment done right.
          </p>
        </div>
      </div>

      {/* The Problem Section */}
      <div className="py-24 md:py-40 relative border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <span className="text-red-600 font-black uppercase tracking-[0.4em] text-xs mb-4 block">The Problem</span>
              <h2 className="text-5xl md:text-7xl font-black text-[#1a1a2e] mb-10 fonzo-heading leading-tight uppercase">
                Traditional Sodas? <br /><span className="text-red-600">Not Great.</span>
              </h2>

              <div className="space-y-10">
                {[
                  { title: "Excessive Sugar", desc: "Up to 40g per can. That's 10 teaspoons of sugar in a single drink." },
                  { title: "Artificial Additives", desc: "Artificial colours, phosphoric acid, and preservatives you don't need." },
                  { title: "Empty Calories", desc: "All the calories, none of the benefit. Just a sugar crash waiting to happen." }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-8 group">
                    <div className="bg-red-50 text-red-600 rounded-[24px] p-5 border border-red-200 group-hover:bg-red-600 group-hover:text-white transition-all shadow-sm">
                      <XCircle className="h-7 w-7" strokeWidth={3} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-[#1a1a2e] mb-2 uppercase tracking-tighter">{item.title}</h3>
                      <p className="text-gray-500 text-lg font-bold uppercase tracking-tighter leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative group">
              <div className="relative bg-[#F0F2F5] border border-gray-200 rounded-[60px] p-16 md:p-24 text-center shadow-lg overflow-hidden">
                <div className="text-9xl mb-12">😓</div>
                <h3 className="text-3xl md:text-4xl font-black text-[#1a1a2e] uppercase fonzo-heading leading-tight">
                  You deserve better than a basic sugar rush.
                </h3>
                <div className="mt-12 h-1 w-24 bg-[#0066CC] mx-auto rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The Solution Section */}
      <div className="py-24 md:py-40 bg-[#F0F2F5] relative overflow-hidden border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24 md:mb-32">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.4em] text-sm mb-6 block">The Answer</span>
            <h2 className="text-6xl md:text-9xl font-black text-[#1a1a2e] mb-8 fonzo-heading uppercase tracking-tighter">
              ENTER <span className="text-[#0066CC]">FONZO</span>
            </h2>
            <p className="text-gray-500 text-xl md:text-2xl font-black uppercase tracking-widest max-w-3xl mx-auto leading-tight">
              The sugar-free carbonated soft drink that delivers bold flavour without the compromise.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              { icon: Heart, color: "#0066CC", title: "Zero Sugar", desc: "All the flavour, none of the sugar. Enjoy guilt-free refreshment every single day." },
              { icon: Zap, color: "#FFD000", title: "Bold Flavour", desc: "Carbonated perfection with real taste. No artificial aftertaste, just pure refreshment." },
              { icon: Leaf, color: "#0066CC", title: "Clean Ingredients", desc: "No artificial nasties. Just quality ingredients you can feel good about drinking." }
            ].map((feature, idx) => (
              <div key={idx} className="group bg-white rounded-[56px] p-12 border border-gray-200 hover:border-[#0066CC]/30 transition-all duration-500 hover:-translate-y-4 shadow-lg">
                <div className="bg-[#F0F2F5] w-24 h-24 rounded-[28px] flex items-center justify-center mb-10 shadow-sm group-hover:scale-110 transition-transform">
                  <feature.icon className="h-10 w-10" style={{ color: feature.color }} strokeWidth={3} />
                </div>
                <h3 className="text-3xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading leading-tight">{feature.title}</h3>
                <p className="text-gray-500 text-lg font-bold uppercase tracking-tighter leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deep Dive Section */}
      <div className="py-24 md:py-40 relative border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-6xl md:text-8xl font-black text-[#1a1a2e] mb-8 fonzo-heading uppercase leading-none">
              The Fonzo <span className="text-[#0066CC]">Difference</span>
            </h2>
            <div className="flex items-center justify-center gap-4">
              <div className="h-px w-12 bg-gray-200"></div>
              <p className="text-gray-500 text-xl font-black tracking-[0.3em] uppercase">What Sets Us Apart</p>
              <div className="h-px w-12 bg-gray-200"></div>
            </div>
          </div>

          <div className="bg-[#002244] rounded-[60px] p-12 md:p-24 border border-gray-200 text-center mb-24 shadow-lg relative overflow-hidden group">
            <div className="inline-flex items-center gap-4 bg-white/10 text-[#FFD000] px-8 py-3 rounded-full font-black text-xs uppercase tracking-[0.4em] mb-12">
              THE FACTS
            </div>
            <p className="text-3xl md:text-5xl text-white font-black leading-tight uppercase fonzo-heading tracking-tighter">
              "Fonzo delivers bold, refreshing carbonated drinks with zero sugar and no artificial sweeteners. Just clean, crisp taste you can enjoy every day."
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="bg-[#0066CC] text-white rounded-[56px] p-12 md:p-16 shadow-lg group hover:bg-[#004999] transition-all duration-700">
              <h3 className="text-4xl font-black mb-12 flex items-center gap-6 uppercase fonzo-heading">
                <CheckCircle className="h-10 w-10 text-white" strokeWidth={3} />
                Benefits
              </h3>
              <ul className="space-y-6">
                {[
                  "Zero Sugar Formula",
                  "Bold, Authentic Flavour",
                  "No Artificial Sweeteners",
                  "Everyday Refreshment",
                  "Clean Ingredient List"
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-6 font-black uppercase tracking-tighter text-lg">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#FFD000] text-[#1a1a2e] rounded-[56px] p-12 md:p-16 shadow-lg group hover:bg-[#e6bb00] transition-all duration-700">
              <h3 className="text-4xl font-black mb-12 flex items-center gap-6 uppercase fonzo-heading">
                <Star className="h-10 w-10 text-[#1a1a2e]" strokeWidth={3} />
                The Edge
              </h3>
              <ul className="space-y-6">
                {[
                  "5 Bold Flavours",
                  "UK Brewed & Bottled",
                  "No Hidden Nasties",
                  "100% Recyclable Packaging",
                  "Great Taste Guaranteed"
                ].map((edge, i) => (
                  <li key={i} className="flex items-center gap-6 font-black uppercase tracking-tighter text-lg">
                    <div className="w-2 h-2 rounded-full bg-[#1a1a2e]"></div>
                    {edge}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-40 text-center pb-20">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className="inline-flex bg-[#0066CC] text-white hover:bg-[#004999] px-10 py-5 md:px-20 md:py-8 rounded-full font-black text-xl md:text-3xl shadow-lg transition-all items-center justify-center gap-4 md:gap-6 group active:scale-95 uppercase"
            >
              Get Started
              <ArrowRight className="h-6 w-6 md:h-10 md:w-10 group-hover:translate-x-3 transition-transform" strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
