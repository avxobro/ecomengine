import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { ShieldCheck, Lock, Eye, CheckCircle, ArrowRight } from 'lucide-react';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Privacy Policy | ${storeName}`,
    description: `Privacy Policy for ${storeName}`,
  };
}

export default async function PrivacyPage() {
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
            Privacy <span className="text-[#FFD000]">Policy</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            Your data, our promise -- we keep it safe.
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

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200 relative overflow-hidden group">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-8 uppercase fonzo-heading leading-tight">Introduction</h2>
            <p className="text-xl text-gray-500 leading-relaxed font-bold uppercase tracking-tighter">
              {store.name} ("we", "our", or "us") is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your information when you browse or shop with us.
            </p>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200 relative overflow-hidden group">
            <div className="flex items-center gap-6 mb-10">
              <div className="bg-white p-5 rounded-2xl shadow-sm">
                <Eye className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] uppercase fonzo-heading">Information We <span className="text-[#0066CC]">Collect</span></h2>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                "Name & Delivery Address",
                "Billing Information",
                "Secure Payment Processing",
                "Order History & Preferences",
                "Account Credentials"
              ].map((item, idx) => (
                <li key={idx} className="flex items-center gap-4 bg-white p-5 rounded-[24px] border border-gray-200 group-hover:border-gray-300 transition-colors">
                  <div className="w-2 h-2 rounded-full bg-[#0066CC]"></div>
                  <span className="text-sm font-black uppercase tracking-widest text-gray-600">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200 relative overflow-hidden group border-l-8 border-l-[#0066CC]">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-10 uppercase fonzo-heading leading-tight">How We Use <br /><span className="text-[#0066CC]">Your Data</span></h2>
            <div className="space-y-6">
              {[
                "Fulfilling your orders",
                "Managing your account & order communications",
                "Marketing communications (with your consent)",
                "Improving our website experience",
                "Fraud prevention & security"
              ].map((text, i) => (
                <div key={i} className="flex items-center gap-6">
                  <span className="text-2xl font-black text-gray-200">0{i + 1}</span>
                  <p className="text-lg md:text-xl text-gray-500 font-bold uppercase tracking-tighter">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#0066CC] text-white rounded-[48px] p-10 md:p-16 shadow-lg">
            <div className="flex items-center gap-6 mb-8">
              <ShieldCheck className="h-10 w-10 text-[#FFD000]" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black uppercase fonzo-heading leading-tight">Data Protection</h2>
            </div>
            <p className="text-xl leading-relaxed font-black uppercase tracking-tighter">
              We deploy industry-standard technical measures to keep your personal data secure. Payments are handled via Stripe -- we never see or store your full card details. Your security is our priority.
            </p>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-10 uppercase fonzo-heading">Your <span className="text-[#0066CC]">Rights</span></h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                "Data Access", "Correction", "Deletion", "Object", "Portability", "Withdraw"
              ].map((right, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl border border-gray-200 text-center transition-all hover:bg-[#0066CC] hover:text-white hover:border-[#0066CC] group">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">{right}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#FFD000] text-[#1a1a2e] rounded-[60px] p-12 md:p-20 shadow-lg">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase fonzo-heading leading-tight">Privacy <br />Questions?</h2>
              <p className="text-xl md:text-2xl font-bold uppercase tracking-tighter mb-12">
                Reach out to our team for any questions about how we handle your data.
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

        {/* Back Home */}
        <div className="mt-32 text-center pb-20">
          <Link href="/fonzo" className="text-[#0066CC] font-black uppercase tracking-widest hover:text-[#004999] transition-colors underline decoration-2 underline-offset-8">
            Back To Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
