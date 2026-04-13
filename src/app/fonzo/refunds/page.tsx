import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { RotateCcw, CheckCircle, XCircle, AlertCircle, ArrowRight, Mail } from 'lucide-react';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Returns & Refunds | ${storeName}`,
    description: `Returns and refund policy for ${storeName}`,
  };
}

export default async function RefundsPage() {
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
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Satisfaction</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Returns <span className="text-[#FFD000]">&</span> Refunds
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            Our commitment to your satisfaction.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-24 md:space-y-40">
          {/* 14 Day Return Policy */}
          <section className="relative group">
            <div className="relative bg-[#F0F2F5] border border-gray-200 p-12 md:p-16 rounded-[48px] overflow-hidden">
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="bg-white p-10 rounded-[40px] shadow-md group-hover:rotate-12 transition-transform duration-500">
                  <RotateCcw className="h-20 w-20 text-[#0066CC]" strokeWidth={3} />
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-4xl md:text-6xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading leading-tight">14-Day <br /><span className="text-[#0066CC]">Peace Of Mind</span></h2>
                  <p className="text-xl md:text-2xl text-gray-500 leading-relaxed font-bold uppercase tracking-tighter">
                    Under the Consumer Contracts Regulations 2013, you have the right to return your purchase within 14 days of receipt for a full refund. No hassle, no stress.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* How to Return */}
          <section>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-7xl font-black text-[#1a1a2e] uppercase fonzo-heading leading-tight">How To <span className="text-[#0066CC]">Return</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { step: "01", title: "Contact Us", desc: `Email info@${store.domain || store.slug + '.com'} with your order number.`, color: "#0066CC" },
                { step: "02", title: "Pack It", desc: "Ensure products are unused and in original packaging.", color: "#FFD000" },
                { step: "03", title: "Ship It", desc: "Use the provided label or our return address in your email.", color: "#0066CC" },
                { step: "04", title: "Get Refunded", desc: "Refunds processed within 14 days of receipt.", color: "#FFD000" }
              ].map((item, idx) => (
                <div key={idx} className="bg-[#F0F2F5] p-10 rounded-[40px] border border-gray-200 group hover:border-[#0066CC]/30 transition-all">
                  <span className="text-5xl font-black fonzo-heading opacity-20 block mb-6 group-hover:opacity-100 group-hover:scale-110 transition-all origin-left" style={{ color: item.color }}>{item.step}</span>
                  <h3 className="text-3xl font-black text-[#1a1a2e] mb-4 uppercase fonzo-heading">{item.title}</h3>
                  <p className="text-lg text-gray-500 font-bold leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conditions */}
          <section>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-[#0066CC] text-white p-12 rounded-[50px] shadow-lg">
                <div className="flex items-center gap-6 mb-10">
                  <div className="bg-white/20 text-white p-4 rounded-3xl">
                    <CheckCircle className="h-8 w-8 text-[#FFD000]" strokeWidth={3} />
                  </div>
                  <h3 className="text-3xl font-black uppercase fonzo-heading">Eligible</h3>
                </div>
                <ul className="space-y-6">
                  {["Unopened products", "Original packaging", "Proof of purchase"].map((check, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase tracking-tighter">
                      <span className="text-white/40">&#8594;</span> {check}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-red-600 text-white p-12 rounded-[50px] shadow-lg">
                <div className="flex items-center gap-6 mb-10">
                  <div className="bg-white/20 text-white p-4 rounded-3xl">
                    <XCircle className="h-8 w-8 text-white" strokeWidth={3} />
                  </div>
                  <h3 className="text-3xl font-black uppercase fonzo-heading">Not Eligible</h3>
                </div>
                <ul className="space-y-6">
                  {["Opened food/drink", "Missing packaging", "Items used or damaged"].map((check, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase tracking-tighter">
                      <span className="text-white/30">&#10005;</span> {check}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Refund Process Steps */}
          <section className="bg-[#F0F2F5] p-12 md:p-20 rounded-[60px] border border-gray-200 relative overflow-hidden group">
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-black text-[#1a1a2e] mb-12 uppercase fonzo-heading leading-tight">The <span className="text-[#0066CC]">Refund</span> Process</h2>
              <div className="space-y-8">
                {[
                  "We'll send you an email confirmation on receipt",
                  "Inspection usually takes 48 hours",
                  "Approved refunds hit your card in 5-10 business days",
                  "Final notification sent when funds are dispatched"
                ].map((text, i) => (
                  <div key={i} className="flex items-center gap-6 group/item">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black text-[#0066CC] fonzo-heading group-hover/item:bg-[#0066CC] group-hover/item:text-white transition-colors shadow-sm">
                      {i + 1}
                    </div>
                    <p className="text-xl md:text-2xl text-gray-500 font-bold uppercase tracking-tighter group-hover/item:text-[#1a1a2e] transition-colors">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Damaged Items */}
          <section className="bg-[#0066CC] text-white p-12 md:p-20 rounded-[60px] shadow-lg relative overflow-hidden">
            <div className="relative z-10 max-w-2xl">
              <div className="bg-white/10 text-white w-20 h-20 rounded-3xl flex items-center justify-center mb-10">
                <AlertCircle className="h-10 w-10 text-[#FFD000]" strokeWidth={3} />
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase fonzo-heading leading-tight">Damaged Order? <br /><span className="text-[#FFD000]">We'll Fix It.</span></h2>
              <p className="text-xl md:text-2xl font-bold uppercase tracking-tighter leading-tight mb-12">
                If your order arrives damaged, contact us immediately at info@{store.domain || store.slug + '.com'}. We'll send a replacement at no cost.
              </p>

              <a
                href={`mailto:info@${store.domain || store.slug + '.com'}`}
                className="bg-[#FFD000] text-[#1a1a2e] hover:bg-white px-12 py-6 rounded-full font-black text-xl transition-all shadow-lg uppercase flex items-center justify-center gap-4 w-full sm:w-auto inline-flex"
              >
                <Mail className="h-6 w-6" />
                Email Returns Team
              </a>
            </div>
          </section>

          {/* CTA */}
          <div className="text-center pt-20">
            <Link
              href="/fonzo"
              className="inline-flex bg-[#0066CC] text-white hover:bg-[#004999] px-16 py-8 rounded-full font-black text-2xl shadow-lg transition-all items-center justify-center gap-6 group active:scale-95 uppercase"
            >
              Back To Shop
              <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
