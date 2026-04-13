import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Gavel, FileText, Scale, ShieldAlert, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Terms of Service | ${storeName}`,
    description: `Terms of Service for ${storeName}`,
  };
}

export default async function TermsOfServicePage() {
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
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Legal</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Terms Of <span className="text-[#FFD000]">Service</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            The legal stuff, kept simple.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-16 md:space-y-24">
          <div className="bg-[#F0F2F5] rounded-[32px] p-8 text-center border border-gray-200">
            <p className="text-lg text-gray-400 font-black uppercase tracking-widest">
              Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200 group">
            <div className="flex items-center gap-6 mb-8">
              <div className="bg-white p-5 rounded-2xl group-hover:scale-110 transition-transform shadow-sm">
                <Gavel className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] uppercase fonzo-heading">1. Use Of <span className="text-[#0066CC]">Service</span></h2>
            </div>
            <p className="text-xl text-gray-500 leading-relaxed font-bold uppercase tracking-tighter">
              By using {store.name}, you represent that you are of legal age to form a binding contract and meet all eligibility requirements. You must be at least 18 years old to use our service.
            </p>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200 group">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-10 uppercase fonzo-heading leading-tight underline decoration-[#0066CC]">2. Account <br />Registration</h2>
            <div className="grid gap-6">
              {[
                "Provide accurate and complete information",
                "Keep your password secure at all times",
                "You are responsible for all activity on your account",
                "Notify us immediately of any security issues"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-6 bg-white p-6 rounded-3xl border border-gray-200">
                  <span className="text-[#0066CC] font-black text-2xl">&#10003;</span>
                  <p className="text-lg text-gray-500 font-bold uppercase tracking-tighter">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#0066CC] text-white rounded-[48px] p-10 md:p-16 shadow-lg">
            <div className="flex items-center gap-6 mb-8">
              <FileText className="h-10 w-10 text-[#FFD000]" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black uppercase fonzo-heading leading-tight">Intellectual Property</h2>
            </div>
            <p className="text-xl leading-relaxed font-black uppercase tracking-tighter">
              All content -- including text, logos, visuals, and branding -- belongs to {store.name}. Do not reproduce, distribute, or create derivative works without our express written consent.
            </p>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200 group border-l-8 border-l-red-500">
            <div className="flex items-center gap-6 mb-10">
              <ShieldAlert className="h-10 w-10 text-red-500" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] uppercase fonzo-heading">Prohibited <span className="text-red-500">Actions</span></h2>
            </div>
            <div className="space-y-4">
              {[
                "Zero tolerance for illegal activity",
                "No tampering with our systems",
                "Avoid automated bot behaviour",
                "No impersonating other users",
                "Do not distribute malicious software"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-4 text-gray-500 font-black uppercase tracking-widest text-sm">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  {text}
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-8 uppercase fonzo-heading">Company <span className="text-[#0066CC]">Details</span></h2>
            <div className="text-xl text-gray-500 font-bold uppercase tracking-tighter space-y-4">
              <p className="text-[#1a1a2e]">Fairway Distribution Ltd</p>
              <p>Company number: 12957989</p>
              <p>Registered: Unit 2, Park Works, River St, Heywood, OL10 4AB</p>
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#FFD000] text-[#1a1a2e] rounded-[60px] p-12 md:p-20 shadow-lg">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase fonzo-heading leading-tight">Legal <br />Questions?</h2>
              <p className="text-xl md:text-2xl font-black uppercase tracking-tighter mb-12">
                Need clarity on the fine print? Get in touch with our team.
              </p>
              <a
                href={`mailto:info@drinkfonzo.com`}
                className="bg-[#002244] text-white hover:bg-[#0066CC] px-12 py-6 rounded-full font-black text-xl transition-all shadow-lg uppercase inline-flex items-center gap-4"
              >
                Contact Us
                <ArrowRight className="h-6 w-6" strokeWidth={3} />
              </a>
            </div>
          </section>
        </div>

        {/* Back Link */}
        <div className="mt-40 text-center pb-20">
          <Link href="/fonzo" className="text-gray-400 font-black uppercase tracking-widest hover:text-[#0066CC] transition-colors underline decoration-1 underline-offset-[12px]">
            Back To Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
