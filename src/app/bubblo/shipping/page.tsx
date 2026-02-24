import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Truck, Package, Clock, MapPin, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Shipping Information | ${storeName}`,
    description: `Delivery and shipping information for ${storeName}`,
  };
}

export default async function ShippingPage() {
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
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#FF4A5D] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Logistics</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Shipping <span className="text-[#93D1FD]">Info</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Everything you need to know about getting your bubbles 🚚
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-24 md:space-y-40">
          {/* Shipping Options */}
          <section>
            <div className="flex items-center gap-4 mb-12">
              <h2 className="text-4xl md:text-6xl font-black text-white uppercase italic bubblo-heading">Delivery Options</h2>
              <div className="flex-1 h-px bg-white/10"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-[#1a1f14] p-10 rounded-[40px] border border-white/5 hover:border-white/20 transition-all group">
                <div className="flex items-center gap-6 mb-8">
                  <div className="bg-[#000000] p-5 rounded-3xl shadow-2xl group-hover:scale-110 transition-transform">
                    <Truck className="h-10 w-10 text-[#FF4A5D]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase italic bubblo-heading">Standard</h3>
                    <p className="text-sm text-white/40 font-black uppercase tracking-widest">2-3 business days</p>
                  </div>
                </div>
                <div className="flex items-baseline gap-4 mb-4">
                  <p className="text-6xl font-black text-white bubblo-heading italic uppercase">£3.95</p>
                  <span className="text-[#93D1FD] font-black uppercase tracking-tighter">Flat Rate</span>
                </div>
                <p className="text-lg font-black text-[#FF4A5D] uppercase tracking-widest italic drop-shadow-lg">FREE ON ORDERS OVER £40! 🫧</p>
              </div>

              <div className="bg-[#1a1f14] p-10 rounded-[40px] border border-[#FF4A5D]/20 hover:border-[#FF4A5D]/50 transition-all group shadow-[0_20px_50px_-15px_rgba(255,74,93,0.1)]">
                <div className="flex items-center gap-6 mb-8">
                  <div className="bg-[#000000] p-5 rounded-3xl shadow-2xl group-hover:scale-110 transition-transform">
                    <Package className="h-10 w-10 text-[#93D1FD]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase italic bubblo-heading">Express</h3>
                    <p className="text-sm text-white/40 font-black uppercase tracking-widest">Next business day</p>
                  </div>
                </div>
                <div className="flex items-baseline gap-4 mb-4">
                  <p className="text-6xl font-black text-white bubblo-heading italic uppercase">£5.95</p>
                  <span className="text-[#93D1FD] font-black uppercase tracking-tighter">Priority</span>
                </div>
                <p className="text-lg font-black text-white uppercase tracking-widest italic opacity-60">Order before 2pm ⚡</p>
              </div>
            </div>
          </section>

          {/* Delivery Areas & Details */}
          <div className="grid md:grid-cols-2 gap-10">
            <section className="bg-[#1a1f14] p-12 rounded-[48px] border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 text-8xl opacity-[0.03] group-hover:scale-110 transition-transform duration-700 select-none">🌍</div>
              <div className="bg-[#000000] w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-2xl">
                <MapPin className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h3 className="text-3xl font-black text-white mb-6 uppercase italic bubblo-heading">UK Mainland</h3>
              <p className="text-lg text-white/50 leading-relaxed font-bold italic">
                We deliver everywhere in the UK. Highlands and islands may take an extra day or two — good things take time.
              </p>
            </section>

            <section className="bg-[#1a1f14] p-12 rounded-[48px] border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 text-8xl opacity-[0.03] group-hover:scale-110 transition-transform duration-700 select-none">🕒</div>
              <div className="bg-[#000000] w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-2xl">
                <Clock className="h-8 w-8 text-[#FF4A5D]" strokeWidth={3} />
              </div>
              <h3 className="text-3xl font-black text-white mb-6 uppercase italic bubblo-heading">Fast Processing</h3>
              <p className="text-lg text-white/50 leading-relaxed font-bold italic">
                Most orders ship within 24 hours. We work fast so you can start glowing fast.
              </p>
            </section>
          </div>

          {/* Tracking */}
          <section className="bg-white text-black p-12 md:p-20 rounded-[60px] relative overflow-hidden group shadow-2xl">
            <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
              <div className="flex-1">
                <h2 className="text-5xl md:text-7xl font-black mb-10 uppercase italic bubblo-heading leading-tight">Track Your <br /><span className="text-[#FF4A5D]">Moment</span></h2>
                <ul className="space-y-6">
                  {["Login to your account dashboard", "Check your ship confirmation email", "Ping our customer support team"].map((step, idx) => (
                    <li key={idx} className="flex items-center gap-4 group/item">
                      <CheckCircle2 className="h-6 w-6 text-[#FF4A5D]" strokeWidth={3} />
                      <span className="text-xl font-black uppercase italic tracking-tighter group-hover/item:translate-x-2 transition-transform">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="hidden lg:block text-[200px] leading-none opacity-10 font-black bubblo-heading select-none">123</div>
            </div>
          </section>

          {/* Important Info Bottom */}
          <section className="text-center">
            <div className="inline-flex items-center gap-4 bg-[#FF4A5D]/10 border border-[#FF4A5D]/20 px-8 py-4 rounded-full mb-12">
              <AlertCircle className="h-6 w-6 text-[#FF4A5D]" />
              <span className="text-white font-black uppercase tracking-[0.2em] text-sm">Important Delivery Notes</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                "No PO Boxes",
                "Estimates Only",
                "Signature Needed",
                "Remote Fees Apply"
              ].map((note, idx) => (
                <div key={idx} className="bg-[#1a1f14] p-6 rounded-3xl border border-white/5 group hover:border-[#FF4A5D]/40 transition-all">
                  <p className="text-white/40 group-hover:text-white font-black uppercase text-xs tracking-[0.2em] transition-colors">{note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTA */}
          <div className="text-center pt-20">
            <Link
              href="/bubblo"
              className="inline-flex bg-white text-black hover:bg-[#93D1FD] px-16 py-8 rounded-full font-black text-2xl shadow-3xl transition-all flex items-center justify-center gap-6 group active:scale-95 uppercase italic"
            >
              Let's Go Back 🫧
              <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
