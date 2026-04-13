import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Heart, Lightbulb, Users, Target, ArrowRight, Globe, ShieldCheck } from 'lucide-react';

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
    title: `Our Story - ${store.name}`,
    description: 'Discover the story behind Fonzo and our mission to deliver bold, sugar-free refreshment for everyone.',
  };
}

export default async function OurStoryPage() {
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
      <div className="relative py-32 md:py-48 overflow-hidden bg-[#002244]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Our Journey</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Our <span className="text-[#FFD000]">Story</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto leading-tight">
            How we set out to change the way people drink soft drinks.
          </p>
        </div>
      </div>

      {/* The Beginning */}
      <div className="py-24 md:py-40 relative border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative group">
              <div className="relative rounded-[60px] overflow-hidden border border-gray-200 shadow-xl aspect-[4/5] md:h-[600px]">
                <img
                  src="/images/hero/fonzo-drinks-on-shelf.jpeg"
                  alt="Fonzo drinks range"
                  className="w-full h-full object-cover transition-transform duration-[5000ms] group-hover:scale-110"
                />
              </div>
            </div>

            <div>
              <span className="text-[#0066CC] font-black uppercase tracking-[0.4em] text-xs mb-4 block">The Beginning</span>
              <h2 className="text-5xl md:text-7xl font-black text-[#1a1a2e] mb-8 fonzo-heading leading-tight uppercase">
                It Started With <br /><span className="text-[#0066CC]">A Problem.</span>
              </h2>

              <div className="space-y-6 text-gray-500 leading-relaxed font-bold text-xl md:text-2xl uppercase tracking-tighter">
                <p>
                  We loved fizzy drinks. The bubbles, the satisfaction of cracking open a cold can. But we hated what came with it.
                </p>
                <p className="text-gray-700">
                  The sugar crashes. The artificial ingredients. The guilt. We knew there had to be a better way to enjoy refreshment.
                </p>
                <p>
                  So we built it. A carbonated soft drink with zero sugar, bold flavour, and clean ingredients. No compromise.
                </p>
              </div>

              <div className="mt-12 flex items-center gap-6">
                <div className="w-16 h-1 w-12 bg-[#0066CC] rounded-full"></div>
                <p className="text-2xl font-black text-[#0066CC] uppercase fonzo-heading">Fonzo was born.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Mission */}
      <div className="py-24 md:py-40 bg-[#0066CC] text-white relative z-10 shadow-xl">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-4 bg-white/10 text-white px-8 py-3 rounded-full mb-10">
            <Target className="h-6 w-6 text-[#FFD000]" strokeWidth={3} />
            <span className="text-sm font-black uppercase tracking-[0.3em]">The Mission</span>
          </div>

          <h2 className="text-5xl md:text-8xl font-black mb-10 fonzo-heading uppercase leading-none">
            Making Refreshment <br /><span className="text-[#FFD000]">Better.</span>
          </h2>

          <p className="text-2xl md:text-4xl leading-tight font-black uppercase tracking-tighter max-w-4xl mx-auto">
            Our mission is simple: create the most delicious sugar-free soft drinks on the planet.
            We believe great taste shouldn't come with a sugar tax. It should come with bold flavour
            and zero compromise.
          </p>
        </div>
      </div>

      {/* Our Values */}
      <div className="py-24 md:py-40 bg-[#F0F2F5] relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24 md:mb-32">
            <h2 className="text-4xl md:text-7xl font-black text-[#1a1a2e] mb-8 fonzo-heading uppercase leading-none">What We <span className="text-[#0066CC]">Stand For</span></h2>
            <div className="w-24 h-2 bg-[#0066CC] mx-auto rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Heart, color: "#0066CC", title: "Quality First", desc: "Every ingredient is chosen for taste and quality. No shortcuts, ever." },
              { icon: Globe, color: "#FFD000", title: "Sustainability", desc: "100% recyclable packaging. A better planet, one can at a time." },
              { icon: ShieldCheck, color: "#0066CC", title: "Transparency", desc: "Honest labelling. Clear ingredients. No hidden surprises." },
              { icon: Users, color: "#FFD000", title: "Community", desc: "Building a community of people who demand more from their drinks." }
            ].map((value, i) => (
              <div key={i} className="group bg-white border border-gray-200 rounded-[40px] p-10 hover:border-[#0066CC]/30 transition-all duration-500 hover:-translate-y-3 shadow-md">
                <div className="bg-[#F0F2F5] w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 transition-transform">
                  <value.icon className="h-8 w-8" style={{ color: value.color }} strokeWidth={3} />
                </div>
                <h3 className="text-2xl font-black text-[#1a1a2e] mb-4 uppercase fonzo-heading leading-tight">{value.title}</h3>
                <p className="text-gray-500 font-bold leading-relaxed text-sm">
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The Quality Deep Dive */}
      <div className="py-24 md:py-40 relative border-t border-gray-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.4em] text-xs mb-4 block">Our Standards</span>
            <h2 className="text-5xl md:text-8xl font-black text-[#1a1a2e] mb-4 fonzo-heading uppercase leading-none">
              Quality <span className="text-[#0066CC]">Guaranteed</span>
            </h2>
          </div>

          <div className="bg-[#F0F2F5] rounded-[60px] p-12 md:p-20 border border-gray-200 relative overflow-hidden group shadow-lg">
            <div className="relative z-10 space-y-10">
              <div className="flex flex-col md:flex-row gap-12 items-center">
                <div className="bg-white p-8 rounded-3xl shadow-md">
                  <ShieldCheck className="h-16 w-16 text-[#0066CC]" strokeWidth={3} />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <p className="text-2xl md:text-3xl text-[#1a1a2e] font-black leading-tight uppercase tracking-tighter">
                    "Fonzo is crafted to the highest standards. We work with expert flavourists to deliver bold taste with zero sugar in every single can."
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-10 pt-10 border-t border-gray-200">
                <p className="text-gray-500 font-bold uppercase tracking-tighter text-lg leading-relaxed">
                  Our drinks are brewed and bottled in the UK, using carefully selected ingredients for maximum flavour and refreshment.
                </p>
                <p className="text-gray-500 font-bold uppercase tracking-tighter text-lg leading-relaxed">
                  Every batch is tested to ensure consistent taste and quality. That's our promise to you.
                </p>
              </div>

              <div className="text-center pt-8">
                <p className="text-4xl font-black text-[#0066CC] fonzo-heading uppercase">Zero Sugar. Big Flavour. Every Time.</p>
              </div>
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-40 text-center">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className="inline-flex bg-[#0066CC] text-white hover:bg-[#004999] px-20 py-8 rounded-full font-black text-3xl shadow-lg transition-all items-center justify-center gap-6 group active:scale-95 uppercase"
            >
              Experience Fonzo
              <ArrowRight className="h-10 w-10 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
