import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { ShieldCheck, Lock, Eye, CheckCircle, ArrowRight } from 'lucide-react';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Privacy Policy | ${storeName}`,
    description: `Privacy Policy for ${storeName}`,
  };
}

export default async function PrivacyPage() {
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
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Legal Protection</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Privacy <span className="text-[#FF4A5D]">Policy</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Your data, our promise - we keep it safe! 🛡️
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

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.03] italic font-black select-none">HI</div>
            <h2 className="text-3xl md:text-5xl font-black text-white mb-8 uppercase italic bubblo-heading leading-tight">Introduction <span className="text-[#FF4A5D]">👋</span></h2>
            <p className="text-xl text-white/50 leading-relaxed font-bold italic uppercase tracking-tighter">
              {store.name} ("we", "our", or "us") is obsessed with your privacy. This policy explains how we collect, use, and safeguard your energy when you browse or shop with us.
            </p>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5 relative overflow-hidden group">
            <div className="flex items-center gap-6 mb-10">
              <div className="bg-black p-5 rounded-2xl">
                <Eye className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading">Intel We <span className="text-[#93D1FD]">Collect</span></h2>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Name & Delivery Intel",
                "Billing Coordinates",
                "Secure Payment Tokenization",
                "Order History & Vibe Preferences",
                "Account Credentials"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-4 bg-black/40 p-5 rounded-[24px] border border-white/5 group-hover:border-white/10 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-[#FF4A5D]"></div>
                  <span className="text-sm font-black uppercase italic tracking-widest text-white/60">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5 relative overflow-hidden group border-l-8 border-l-[#FF4A5D]">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-10 uppercase italic bubblo-heading leading-tight">How We Use <br /><span className="text-[#FF4A5D]">Your Data 🎯</span></h2>
            <div className="space-y-6">
              {[
                "Fulfilling your flavour fix",
                "Direct account & order connectivity",
                "Exclusive marketing energy (with your OK)",
                "Evolving our digital experience",
                "Bulletproof fraud prevention"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-6">
                  <span className="text-2xl font-black text-white/10 italic">0{i + 1}</span>
                  <p className="text-lg md:text-xl text-white/50 font-bold italic uppercase tracking-tighter">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white text-black rounded-[48px] p-10 md:p-16 shadow-3xl transform rotate-1">
            <div className="flex items-center gap-6 mb-8">
              <ShieldCheck className="h-10 w-10 text-[#FF4A5D]" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black uppercase italic bubblo-heading leading-tight">Data Protection</h2>
            </div>
            <p className="text-xl leading-relaxed font-black uppercase italic tracking-tighter">
              We deploy top-tier technical measures to keep your personal data locked down. Payments are handled via Stripe — we never see or store your full card details. Zero risk, all reward.
            </p>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-10 uppercase italic bubblo-heading">Your <span className="text-[#93D1FD]">Rights ✊</span></h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                "Data Access", "Correction", "Deletion", "Object", "Portability", "Withdraw"
              ].map((right, i) => (
                <div key={i} className="bg-black/50 p-4 rounded-2xl border border-white/5 text-center transition-all hover:bg-[#93D1FD] hover:text-black group">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">{right}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#FF4A5D] text-white rounded-[60px] p-12 md:p-20 shadow-2xl">
            <div className="absolute top-0 right-0 p-12 text-9xl leading-none opacity-20 font-black italic select-none">?</div>
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase italic bubblo-heading leading-tight">Privacy <br /><span className="text-black">Questions?</span></h2>
              <p className="text-xl md:text-2xl font-bold italic uppercase tracking-tighter mb-12">
                Reach out to our compliance squad for any clarity on how we handle your intel.
              </p>
              <a
                href={`mailto:info@drinkbubblo.com`}
                className="bg-black text-white hover:bg-white hover:text-black px-12 py-6 rounded-full font-black text-xl transition-all shadow-2xl uppercase italic inline-flex items-center gap-4"
              >
                Contact Security Team
                <ArrowRight className="h-6 w-6" strokeWidth={3} />
              </a>
            </div>
          </section>
        </div>

        {/* Back Home */}
        <div className="mt-32 text-center pb-20">
          <Link href="/bubblo" className="text-[#93D1FD] font-black uppercase italic tracking-widest hover:text-white transition-colors underline decoration-2 underline-offset-8">
            Back To The Bubbles
          </Link>
        </div>
      </div>
    </div>
  );
}
