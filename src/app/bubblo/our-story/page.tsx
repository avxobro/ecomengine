import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Heart, Lightbulb, Users, Target, ArrowRight, Sparkles, Globe, ShieldCheck } from 'lucide-react';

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
    title: `Our Story - ${store.name}`,
    description: 'Discover the story behind Bubblo and our mission to revolutionize refreshment with gut-healthy prebiotic sodas.',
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
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];
  const basePath = getStoreBasePath('bubblo', hostname);

  // Fetch first category for dynamic links
  const categoriesResult = await pool.query(
    'SELECT slug FROM categories WHERE store_id = $1 AND parent_id IS NULL ORDER BY name LIMIT 1',
    [store.id]
  );
  const firstCategorySlug = categoriesResult.rows[0]?.slug || 'drinks';

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Hero Section */}
      <div className="relative py-32 md:py-48 overflow-hidden bg-[#000000]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/10 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/10 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#FF4A5D] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Legacy In The Making</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Our <span className="text-[#93D1FD]">Story</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto leading-tight">
            How we went from frustrated soda lovers to prebiotic pioneers 🫧
          </p>
        </div>
      </div>

      {/* The Beginning */}
      <div className="py-24 md:py-40 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div className="relative group">
              <div className="absolute inset-x-0 inset-y-0 bg-[#93D1FD] rounded-[60px] blur-[60px] opacity-[0.05] group-hover:opacity-[0.1] transition-opacity duration-1000"></div>
              <div className="relative rounded-[60px] overflow-hidden border border-white/10 shadow-3xl aspect-[4/5] md:h-[600px]">
                <img
                  src="/images/hero/bubblo-drinks-on-shelf.jpeg"
                  alt="Bubblo Evolution"
                  className="w-full h-full object-cover transition-transform duration-[5000ms] group-hover:scale-110"
                />
              </div>
            </div>

            <div>
              <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-xs mb-4 block">The Genesis</span>
              <h2 className="text-5xl md:text-7xl font-black text-white mb-8 bubblo-heading leading-tight uppercase italic">
                It Started With <br /><span className="text-[#FF4A5D]">A Problem.</span>
              </h2>

              <div className="space-y-6 text-white/40 leading-relaxed font-bold text-xl md:text-2xl uppercase italic tracking-tighter">
                <p>
                  We loved fizzy drinks. The bubbles, the satisfaction of cracking open a cold can. But we hated what came with it.
                </p>
                <p className="text-white/60">
                  The sugar crashes. The liquid junk. The artificial guilt. We knew there had to be a better way to refresh.
                </p>
                <p>
                  So we built it. A soda that actually does something for your body. A drink that tastes legendary AND fuels your gut health.
                </p>
              </div>

              <div className="mt-12 flex items-center gap-6">
                <div className="w-16 h-1 w-12 bg-[#FF4A5D] rounded-full"></div>
                <p className="text-2xl font-black text-[#FF4A5D] uppercase bubblo-heading italic">Bubblo was born. 🫧</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Our Mission - High Contrast */}
      <div className="py-24 md:py-40 bg-white text-black relative z-10 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-4 bg-black text-white px-8 py-3 rounded-full mb-10">
            <Target className="h-6 w-6 text-[#FF4A5D]" strokeWidth={3} />
            <span className="text-sm font-black uppercase tracking-[0.3em]">The Mission</span>
          </div>

          <h2 className="text-5xl md:text-8xl font-black mb-10 bubblo-heading uppercase italic leading-none">
            Making Wellness <br /><span className="text-[#FF4A5D]">Delicious.</span>
          </h2>

          <p className="text-2xl md:text-4xl leading-tight font-black uppercase italic tracking-tighter max-w-4xl mx-auto">
            Our mission is simple: create the most delicious prebiotic sodas on the planet.
            We believe wellness shouldn't taste like punishment. It should taste like joy,
            celebration, and pure energy.
          </p>
        </div>
      </div>

      {/* Our Values - Grid */}
      <div className="py-24 md:py-40 bg-[#000000] relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-24 md:mb-32">
            <h2 className="text-4xl md:text-7xl font-black text-white mb-8 bubblo-heading uppercase italic leading-none">What We <span className="text-[#93D1FD]">Stand For</span></h2>
            <div className="w-24 h-2 bg-[#FF4A5D] mx-auto rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: Heart, color: "#FF4A5D", title: "Health First", desc: "Your gut health is our obsession. Every ingredient is chosen for impact." },
              { icon: Globe, color: "#93D1FD", title: "Sustainability", desc: "100% recyclable. 100% conscious. A better planet, one bubble at a time." },
              { icon: Sparkles, color: "#FFFFFF", title: "Transparency", desc: "Honest labeling. Clear extraction. No secrets, just science-backed fizz." },
              { icon: Users, color: "#FF4A5D", title: "Community", desc: "Building a cult of people who demand more from their refreshments." }
            ].map((value, i) => (
              <div key={i} className="group bg-[#1a1f14] border border-white/5 rounded-[40px] p-10 hover:border-white/20 transition-all duration-500 hover:-translate-y-3">
                <div className="bg-[#000000] w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-2xl group-hover:scale-110 transition-transform">
                  <value.icon className="h-8 w-8" style={{ color: value.color }} strokeWidth={3} />
                </div>
                <h3 className="text-2xl font-black text-white mb-4 uppercase italic bubblo-heading leading-tight">{value.title}</h3>
                <p className="text-white/40 font-bold italic leading-relaxed text-sm">
                  {value.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The Science Deep Dive */}
      <div className="py-24 md:py-40 relative border-t border-white/5 bg-[#000000]">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="text-center mb-20">
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-xs mb-4 block">The Laboratory</span>
            <h2 className="text-5xl md:text-8xl font-black text-white mb-4 bubblo-heading uppercase italic leading-none">
              Backed By <span className="text-[#FF4A5D]">Science</span>
            </h2>
          </div>

          <div className="bg-[#1a1f14] rounded-[60px] p-12 md:p-20 border border-white/5 relative overflow-hidden group shadow-3xl">
            <div className="absolute top-0 right-0 p-12 text-9xl italic font-black opacity-[0.02] select-none group-hover:scale-110 transition-transform duration-1000">SFX</div>
            <div className="relative z-10 space-y-10">
              <div className="flex flex-col md:flex-row gap-12 items-center">
                <div className="bg-black p-8 rounded-3xl shadow-2xl">
                  <ShieldCheck className="h-16 w-16 text-[#FF4A5D]" strokeWidth={3} />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <p className="text-2xl md:text-3xl text-white font-black leading-tight italic uppercase tracking-tighter">
                    "Bubblo isn't just tasty — it's engineered. We spent months in the lab with nutritionists to lock in the perfect prebiotic ratio."
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-10 pt-10 border-t border-white/5">
                <p className="text-white/40 font-bold italic uppercase tracking-tighter text-lg leading-relaxed">
                  Our prebiotics are clinically proven to fuel beneficial bacteria, firing up your digestion, immunity, and overall mental clarity.
                </p>
                <p className="text-white/40 font-bold italic uppercase tracking-tighter text-lg leading-relaxed">
                  We didn't stop there. Natural fruit extracts and pure botanicals ensure it tastes as legendary as the science behind it.
                </p>
              </div>

              <div className="text-center pt-8">
                <p className="text-4xl font-black text-[#FF4A5D] bubblo-heading italic uppercase">Built Different. Drunk Harder. 🎯</p>
              </div>
            </div>
          </div>

          {/* Final CTA */}
          <div className="mt-40 text-center">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className="inline-flex bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-[#000000] px-20 py-8 rounded-full font-black text-3xl shadow-[0_20px_60px_-15px_rgba(255,74,93,0.5)] transition-all flex items-center justify-center gap-6 group active:scale-95 uppercase italic"
            >
              Experience The Glow
              <ArrowRight className="h-10 w-10 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
