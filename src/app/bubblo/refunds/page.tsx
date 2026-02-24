import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { RotateCcw, CheckCircle, XCircle, AlertCircle, ArrowRight, Sparkles, Mail } from 'lucide-react';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Returns & Refunds | ${storeName}`,
    description: `Returns and refund policy for ${storeName}`,
  };
}

export default async function RefundsPage() {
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
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Satisfaction</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Returns <span className="text-[#FF4A5D]">&</span> Refunds
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Our commitment to your satisfaction 💯
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-24 md:space-y-40">
          {/* 14 Day Return Policy */}
          <section className="relative group">
            <div className="absolute inset-0 bg-white rounded-[48px] blur-[60px] opacity-[0.02] group-hover:opacity-[0.05] transition-opacity"></div>
            <div className="relative bg-[#1a1f14] border border-white/5 p-12 md:p-16 rounded-[48px] overflow-hidden">
              <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="bg-[#000000] p-10 rounded-[40px] shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                  <RotateCcw className="h-20 w-20 text-[#FF4A5D]" strokeWidth={3} />
                </div>
                <div className="text-center md:text-left">
                  <h2 className="text-4xl md:text-6xl font-black text-white mb-6 uppercase italic bubblo-heading leading-tight">14-Day <br /><span className="text-[#93D1FD]">Peace Of Mind</span></h2>
                  <p className="text-xl md:text-2xl text-white/50 leading-relaxed font-bold italic uppercase tracking-tighter">
                    Under the Consumer Contracts Regulations 2013, you have the right to return your purchase within 14 days of receipt for a full refund. No hoops, no stress.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* How to Return */}
          <section>
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-7xl font-black text-white uppercase italic bubblo-heading leading-tight">How To <span className="text-[#FF4A5D]">Return</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { step: "01", title: "Contact Us", desc: `Email info@${store.domain || store.slug + '.com'} with your order number.`, color: "#FF4A5D" },
                { step: "02", title: "Pack It", desc: "Ensure products are unused and in original packaging with tags.", color: "#93D1FD" },
                { step: "03", title: "Ship It", desc: "Use the provided label or our return address in your email.", color: "#FFFFFF" },
                { step: "04", title: "Get Paid", desc: "Refunds processed within 14 days of receipt.", color: "#FF4A5D" }
              ].map((item, idx) => (
                <div key={idx} className="bg-[#1a1f14] p-10 rounded-[40px] border border-white/5 group hover:border-white/20 transition-all">
                  <span className="text-5xl font-black bubblo-heading italic opacity-20 block mb-6 group-hover:opacity-100 group-hover:scale-110 transition-all origin-left" style={{ color: item.color }}>{item.step}</span>
                  <h3 className="text-3xl font-black text-white mb-4 uppercase italic bubblo-heading">{item.title}</h3>
                  <p className="text-lg text-white/40 font-bold leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Conditions */}
          <section>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-white text-black p-12 rounded-[50px] shadow-2xl transform rotate-1 hover:rotate-0 transition-transform">
                <div className="flex items-center gap-6 mb-10">
                  <div className="bg-black text-white p-4 rounded-3xl">
                    <CheckCircle className="h-8 w-8 text-green-400" strokeWidth={3} />
                  </div>
                  <h3 className="text-3xl font-black uppercase italic bubblo-heading">Eligible ✓</h3>
                </div>
                <ul className="space-y-6">
                  {["Unopened products", "Original packaging", "Proof of purchase"].map((check, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase italic tracking-tighter">
                      <span className="text-gray-300">→</span> {check}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#FF4A5D] text-white p-12 rounded-[50px] shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform">
                <div className="flex items-center gap-6 mb-10">
                  <div className="bg-black text-white p-4 rounded-3xl">
                    <XCircle className="h-8 w-8 text-[#FF4A5D]" strokeWidth={3} />
                  </div>
                  <h3 className="text-3xl font-black uppercase italic bubblo-heading">Restricted ✗</h3>
                </div>
                <ul className="space-y-6">
                  {["Opened food/drink", "Missing packaging", "Items used or damaged"].map((check, i) => (
                    <li key={i} className="flex items-center gap-4 font-black uppercase italic tracking-tighter">
                      <span className="text-black/20 font-black tracking-widest">XXXXX</span> {check}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Refund Process Steps */}
          <section className="bg-[#1a1f14] p-12 md:p-20 rounded-[60px] border border-white/5 relative overflow-hidden group">
            <div className="absolute top-[-50px] left-[-50px] w-64 h-64 bg-[#93D1FD]/5 rounded-full blur-[80px]"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-black text-white mb-12 uppercase italic bubblo-heading leading-tight">The <span className="text-[#93D1FD]">Refund</span> Process</h2>
              <div className="space-y-8">
                {[
                  "We'll ping you an email confirmation on receipt",
                  "Inspection usually takes 48 hours for safety",
                  "Approved refunds hit your card in 5-10 business days",
                  "Final notification sent when funds are dispatched"
                ].map((text, i) => (
                  <div key={i} className="flex items-center gap-6 group/item">
                    <div className="w-12 h-12 bg-[#000000] rounded-2xl flex items-center justify-center font-black text-[#93D1FD] bubblo-heading italic group-hover/item:bg-[#93D1FD] group-hover/item:text-black transition-colors">
                      {i + 1}
                    </div>
                    <p className="text-xl md:text-2xl text-white/50 font-bold italic uppercase tracking-tighter group-hover/item:text-white transition-colors">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Damaged Items - Alert style */}
          <section className="bg-[#FF4A5D] text-white p-12 md:p-20 rounded-[60px] shadow-[0_40px_80px_-20px_rgba(255,74,93,0.4)] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 text-9xl leading-none opacity-20 font-black bubblo-heading select-none italic text-black">DAMAGED</div>
            <div className="relative z-10 max-w-2xl">
              <div className="bg-black text-white w-20 h-20 rounded-3xl flex items-center justify-center mb-10 shadow-3xl">
                <AlertCircle className="h-10 w-10 text-[#FF4A5D]" strokeWidth={3} />
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase italic bubblo-heading leading-tight">Broken? <br />We'll <span className="text-black">Fix It.</span></h2>
              <p className="text-xl md:text-2xl font-bold italic uppercase tracking-tighter leading-tight mb-12">
                If your order arrives damaged, ping us immediately at info@{store.domain || store.slug + '.com'}. We'll send a fresh batch at zero cost.
              </p>

              <a
                href={`mailto:info@${store.domain || store.slug + '.com'}`}
                className="bg-black text-white hover:bg-white hover:text-black px-12 py-6 rounded-full font-black text-xl transition-all shadow-2xl uppercase italic flex items-center justify-center gap-4 w-full sm:w-auto inline-flex"
              >
                <Mail className="h-6 w-6" />
                Email Returns Team
              </a>
            </div>
          </section>

          {/* CTA */}
          <div className="text-center pt-20">
            <Link
              href="/bubblo"
              className="inline-flex bg-white text-black hover:bg-[#93D1FD] px-16 py-8 rounded-full font-black text-2xl shadow-3xl transition-all flex items-center justify-center gap-6 group active:scale-95 uppercase italic"
            >
              Let's Keep Shopping 🫧
              <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
