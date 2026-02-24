import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Gavel, FileText, Scale, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Terms of Service | ${storeName}`,
    description: `Terms of Service for ${storeName}`,
  };
}

export default async function TermsOfServicePage() {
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
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">The Agreement</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Terms Of <span className="text-[#FF4A5D]">Service</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            The legal stuff (but simplified for the squad) ⚖️
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-16 md:space-y-24">
          <div className="bg-[#1a1f14] rounded-[32px] p-8 text-center border border-white/5">
            <p className="text-lg text-white/30 font-black uppercase italic tracking-widest">
              Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5 group">
            <div className="flex items-center gap-6 mb-8">
              <div className="bg-black p-5 rounded-2xl group-hover:scale-110 transition-transform">
                <Gavel className="h-8 w-8 text-[#FF4A5D]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading">1. Use Of <span className="text-[#FF4A5D]">Service</span></h2>
            </div>
            <p className="text-xl text-white/50 leading-relaxed font-bold italic uppercase tracking-tighter">
              By using {store.name}, you represent that you are of legal age to form a binding contract and meet all eligibility requirements. We keep it 100 — you must be at least 18 years old to ride with us.
            </p>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5 group">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-10 uppercase italic bubblo-heading leading-tight underline decoration-[#93D1FD]">2. Account <br />Registration</h2>
            <div className="grid gap-6">
              {[
                "Provide accurate and complete intel",
                "Guard your password like your life depends on it",
                "Assume full responsibility for your account energy",
                "Instantly notify us of any security leaks"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-6 bg-black/40 p-6 rounded-3xl border border-white/5">
                  <span className="text-[#93D1FD] font-black text-2xl italic">✓</span>
                  <p className="text-lg text-white/40 font-bold uppercase italic tracking-tighter">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white text-black rounded-[48px] p-10 md:p-16 shadow-3xl transform -rotate-1">
            <div className="flex items-center gap-6 mb-8">
              <Sparkles className="h-10 w-10 text-black" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black uppercase italic bubblo-heading leading-tight">Intellectual Property</h2>
            </div>
            <p className="text-xl leading-relaxed font-black uppercase italic tracking-tighter">
              All content — including text, logos, visuals, and the secret sauce — belongs to {store.name}. No stealing our vibe. Do not reproduce, distribute, or create derivative energy without our express written consent.
            </p>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5 group border-l-8 border-l-red-500">
            <div className="flex items-center gap-6 mb-10">
              <ShieldAlert className="h-10 w-10 text-red-500" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading">Prohibited <span className="text-red-500">Actions</span></h2>
            </div>
            <div className="space-y-4">
              {[
                "Zero tolerance for illegal activity",
                "No tampering with the bubblo matrix",
                "Avoid automated bot behavior",
                "No impersonating other legends",
                "Keep your viruses to yourself"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-4 text-white/30 font-black uppercase italic tracking-widest text-sm">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  {text}
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-8 uppercase italic bubblo-heading">Corporate <span className="text-[#93D1FD]">Stats</span></h2>
            <div className="text-xl text-white/40 font-bold italic uppercase tracking-tighter space-y-4">
              <p className="text-white">Fairway Distribution Ltd</p>
              <p>Company number: 12957989</p>
              <p>Reg: Unit 2, Park Works, River St, Heywood, OL10 4AB</p>
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#93D1FD] text-black rounded-[60px] p-12 md:p-20 shadow-2xl">
            <div className="absolute top-0 right-0 p-12 text-9xl leading-none opacity-20 font-black italic select-none">!</div>
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase italic bubblo-heading leading-tight">Legal <br /><span className="text-white">Questions?</span></h2>
              <p className="text-xl md:text-2xl font-black italic uppercase tracking-tighter mb-12">
                Confused about the fine print? Don't stress. Ping our legal squad for a breakdown.
              </p>
              <a
                href={`mailto:info@drinkbubblo.com`}
                className="bg-black text-white hover:bg-white hover:text-black px-12 py-6 rounded-full font-black text-xl transition-all shadow-2xl uppercase italic inline-flex items-center gap-4"
              >
                Contact Legal Squad
                <ArrowRight className="h-6 w-6" strokeWidth={3} />
              </a>
            </div>
          </section>
        </div>

        {/* Back Link */}
        <div className="mt-40 text-center pb-20">
          <Link href="/bubblo" className="text-white/20 font-black uppercase italic tracking-widest hover:text-[#FF4A5D] transition-colors underline decoration-1 underline-offset-[12px]">
            Return To The Main Feed
          </Link>
        </div>
      </div>
    </div>
  );
}
