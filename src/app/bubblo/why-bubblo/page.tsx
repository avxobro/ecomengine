import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { getStoreBasePath } from '@/lib/store-utils';
import Link from 'next/link';
import { Sparkles, Heart, Leaf, Zap, CheckCircle, ArrowRight, ShieldCheck, Droplet, Star, XCircle } from 'lucide-react';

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
    title: `Why Bubblo? - ${store.name}`,
    description: 'Discover the benefits of prebiotic sodas and why Bubblo is revolutionizing refreshment with gut-healthy ingredients.',
  };
}

export default async function WhyBubbloPage() {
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
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">The Revolution</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Why <span className="text-[#FF4A5D]">Bubblo?</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto leading-tight">
            Finally, a soda that actually loves you back. 🤝
          </p>
        </div>
      </div>

      {/* The Problem Section */}
      <div className="py-24 md:py-40 relative border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <span className="text-[#FF4A5D] font-black uppercase tracking-[0.4em] text-xs mb-4 block">The Problem</span>
              <h2 className="text-5xl md:text-7xl font-black text-white mb-10 bubblo-heading leading-tight uppercase italic">
                Traditional Sodas? <br /><span className="text-[#FF4A5D]">NOT SO GOOD.</span>
              </h2>

              <div className="space-y-10">
                {[
                  { title: "Excessive Sugar", desc: "40g per can. That's 10 teaspoons of liquid junk waiting to crash your frequency." },
                  { title: "Toxic Additives", desc: "Artificial colors, phosphoric acid, and preservatives that build up in your hardware." },
                  { title: "Gut Wrecker", desc: "These drinks nuke your good bacteria, leaving your microbiome in total chaos." }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-8 group">
                    <div className="bg-[#FF4A5D]/10 text-[#FF4A5D] rounded-[24px] p-5 border border-[#FF4A5D]/20 group-hover:bg-[#FF4A5D] group-hover:text-white transition-all shadow-xl">
                      <XCircle className="h-7 w-7" strokeWidth={3} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-white mb-2 uppercase italic tracking-tighter">{item.title}</h3>
                      <p className="text-white/30 text-lg font-bold italic uppercase tracking-tighter leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-x-0 inset-y-0 bg-[#FF4A5D] rounded-[60px] blur-[80px] opacity-[0.05] group-hover:opacity-[0.1] transition-opacity duration-1000"></div>
              <div className="relative bg-[#1a1f14] border border-white/5 rounded-[60px] p-16 md:p-24 text-center shadow-3xl overflow-hidden">
                <div className="absolute top-0 right-0 p-12 text-9xl opacity-[0.02] italic font-black select-none">BAD</div>
                <div className="text-9xl mb-12 animate-bounce">😓</div>
                <h3 className="text-3xl md:text-4xl font-black text-white uppercase italic bubblo-heading leading-tight">
                  You deserve better than a basic sugar rush.
                </h3>
                <div className="mt-12 h-1 w-24 bg-[#FF4A5D] mx-auto rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* The Solution Section */}
      <div className="py-24 md:py-40 bg-[#000000] relative overflow-hidden border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24 md:mb-32">
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Our Answer</span>
            <h2 className="text-6xl md:text-9xl font-black text-white mb-8 bubblo-heading uppercase italic tracking-tighter">
              ENTER <span className="text-[#93D1FD]">BUBBLO</span> 🫧
            </h2>
            <p className="text-white/40 text-xl md:text-2xl font-black uppercase tracking-widest italic max-w-3xl mx-auto leading-tight">
              The refreshing soda that actually does something legendary for your body.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              { icon: Heart, color: "#FF4A5D", title: "Prebiotic Powered", desc: "Each can fuels the good bacteria in your gut, firing up digestion and immunity." },
              { icon: Zap, color: "#93D1FD", title: "Guilt Free Energy", desc: "All the flavour, none of the crash. Naturally sweetened for clean, sustained vibes." },
              { icon: Leaf, color: "#FFFFFF", title: "Real Ingredients", desc: "No artificial nasties. Just real fruit extracts and botanicals you'll actually crave." }
            ].map((feature, idx) => (
              <div key={idx} className="group bg-[#1a1f14] rounded-[56px] p-12 border border-white/5 hover:border-white/20 transition-all duration-500 hover:-translate-y-4 shadow-3xl">
                <div className="bg-black w-24 h-24 rounded-[28px] flex items-center justify-center mb-10 shadow-2xl group-hover:scale-110 transition-transform">
                  <feature.icon className="h-10 w-10" style={{ color: feature.color }} strokeWidth={3} />
                </div>
                <h3 className="text-3xl font-black text-white mb-6 uppercase italic bubblo-heading leading-tight">{feature.title}</h3>
                <p className="text-white/30 text-lg font-bold italic uppercase tracking-tighter leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Deep Dive Section */}
      <div className="py-24 md:py-40 relative border-t border-white/5">
        <div className="max-w-5xl mx-auto px-4 relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-6xl md:text-8xl font-black text-white mb-8 bubblo-heading uppercase italic leading-none">
              Gut Health <span className="text-[#FF4A5D]">101</span>
            </h2>
            <div className="flex items-center justify-center gap-4">
              <div className="h-px w-12 bg-white/20"></div>
              <p className="text-white/40 text-xl font-black tracking-[0.3em] uppercase italic">Internal Infrastructure</p>
              <div className="h-px w-12 bg-white/20"></div>
            </div>
          </div>

          <div className="bg-[#1a1f14] rounded-[60px] p-12 md:p-24 border border-white/5 text-center mb-24 shadow-3xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 p-12 text-9xl opacity-[0.01] italic font-black select-none group-hover:scale-110 transition-transform duration-[5000ms]">LAB</div>
            <div className="inline-flex items-center gap-4 bg-white/5 text-[#FF4A5D] px-8 py-3 rounded-full font-black text-xs uppercase tracking-[0.4em] mb-12 border border-white/5 shadow-2xl">
              <Sparkles className="h-4 w-4 animate-pulse" />
              THE SCIENCE
            </div>
            <p className="text-3xl md:text-5xl text-white font-black leading-tight italic uppercase bubblo-heading tracking-tighter">
              "Prebiotics are super-fibers that fuel your good bacteria, allowing your microbiome to flourish and keeping your skin, mood, and immunity in peak state."
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            <div className="bg-white text-black rounded-[56px] p-12 md:p-16 shadow-3xl group hover:bg-[#93D1FD] transition-all duration-700">
              <h3 className="text-4xl font-black mb-12 flex items-center gap-6 uppercase italic bubblo-heading">
                <CheckCircle className="h-10 w-10 text-black" strokeWidth={3} />
                Benefits
              </h3>
              <ul className="space-y-6">
                {[
                  "Optimized Digestion",
                  "Bulletproof Immunity",
                  "Elite Nutrient Absorption",
                  "Total Mental Clarity",
                  "Natural Energy Balance"
                ].map((benefit, i) => (
                  <li key={i} className="flex items-center gap-6 font-black uppercase italic tracking-tighter text-lg">
                    <div className="w-2 h-2 rounded-full bg-black"></div>
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#FF4A5D] text-white rounded-[56px] p-12 md:p-16 shadow-3xl group hover:bg-black transition-all duration-700">
              <h3 className="text-4xl font-black mb-12 flex items-center gap-6 uppercase italic bubblo-heading">
                <Star className="h-10 w-10 text-white" strokeWidth={3} />
                The Edge
              </h3>
              <ul className="space-y-6">
                {[
                  "Clinical Grade Formula",
                  "Science Backed Fizz",
                  "No Hidden Toxins",
                  "Recyclable For Good",
                  "Botanical Extraction"
                ].map((edge, i) => (
                  <li key={i} className="flex items-center gap-6 font-black uppercase italic tracking-tighter text-lg">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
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
              className="inline-flex bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-black px-10 py-5 md:px-20 md:py-8 rounded-full font-black text-xl md:text-3xl shadow-[0_20px_60px_-15px_rgba(255,74,93,0.5)] transition-all flex items-center justify-center gap-4 md:gap-6 group active:scale-95 uppercase italic"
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
