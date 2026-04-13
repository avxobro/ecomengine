import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Truck, Package, Clock, MapPin, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Shipping Information | ${storeName}`,
    description: `Delivery and shipping information for ${storeName}`,
  };
}

export default async function ShippingPage() {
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
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Delivery</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Shipping <span className="text-[#FFD000]">Info</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            Everything you need to know about getting your Fonzo
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-24 md:space-y-40">
          {/* Shipping Options */}
          <section>
            <div className="flex items-center gap-4 mb-12">
              <h2 className="text-4xl md:text-6xl font-black text-[#1a1a2e] uppercase fonzo-heading">Delivery Options</h2>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-[#F0F2F5] p-10 rounded-[40px] border border-gray-200 hover:border-[#0066CC]/30 transition-all group">
                <div className="flex items-center gap-6 mb-8">
                  <div className="bg-white p-5 rounded-3xl shadow-md group-hover:scale-110 transition-transform">
                    <Truck className="h-10 w-10 text-[#0066CC]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#1a1a2e] uppercase fonzo-heading">Standard</h3>
                    <p className="text-sm text-gray-500 font-black uppercase tracking-widest">2-3 business days</p>
                  </div>
                </div>
                <div className="flex items-baseline gap-4 mb-4">
                  <p className="text-6xl font-black text-[#1a1a2e] fonzo-heading uppercase">{"\u00A3"}3.95</p>
                  <span className="text-[#0066CC] font-black uppercase tracking-tighter">Flat Rate</span>
                </div>
                <p className="text-lg font-black text-[#0066CC] uppercase tracking-widest">FREE ON ORDERS OVER {"\u00A3"}40!</p>
              </div>

              <div className="bg-[#F0F2F5] p-10 rounded-[40px] border border-[#0066CC]/20 hover:border-[#0066CC]/50 transition-all group shadow-md">
                <div className="flex items-center gap-6 mb-8">
                  <div className="bg-white p-5 rounded-3xl shadow-md group-hover:scale-110 transition-transform">
                    <Package className="h-10 w-10 text-[#FFD000]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#1a1a2e] uppercase fonzo-heading">Express</h3>
                    <p className="text-sm text-gray-500 font-black uppercase tracking-widest">Next business day</p>
                  </div>
                </div>
                <div className="flex items-baseline gap-4 mb-4">
                  <p className="text-6xl font-black text-[#1a1a2e] fonzo-heading uppercase">{"\u00A3"}5.95</p>
                  <span className="text-[#0066CC] font-black uppercase tracking-tighter">Priority</span>
                </div>
                <p className="text-lg font-black text-gray-500 uppercase tracking-widest">Order before 2pm</p>
              </div>
            </div>
          </section>

          {/* Delivery Areas & Details */}
          <div className="grid md:grid-cols-2 gap-10">
            <section className="bg-[#F0F2F5] p-12 rounded-[48px] border border-gray-200 relative overflow-hidden group">
              <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-md">
                <MapPin className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h3 className="text-3xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading">UK Mainland</h3>
              <p className="text-lg text-gray-500 leading-relaxed font-bold">
                We deliver everywhere in the UK. Highlands and islands may take an extra day or two -- good things take time.
              </p>
            </section>

            <section className="bg-[#F0F2F5] p-12 rounded-[48px] border border-gray-200 relative overflow-hidden group">
              <div className="bg-white w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-md">
                <Clock className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h3 className="text-3xl font-black text-[#1a1a2e] mb-6 uppercase fonzo-heading">Fast Processing</h3>
              <p className="text-lg text-gray-500 leading-relaxed font-bold">
                Most orders ship within 24 hours. We work fast so you can get refreshed fast.
              </p>
            </section>
          </div>

          {/* Tracking */}
          <section className="bg-[#0066CC] text-white p-12 md:p-20 rounded-[60px] relative overflow-hidden group shadow-lg">
            <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center">
              <div className="flex-1">
                <h2 className="text-5xl md:text-7xl font-black mb-10 uppercase fonzo-heading leading-tight">Track Your <br /><span className="text-[#FFD000]">Order</span></h2>
                <ul className="space-y-6">
                  {["Login to your account dashboard", "Check your shipping confirmation email", "Contact our customer support team"].map((step, idx) => (
                    <li key={idx} className="flex items-center gap-4 group/item">
                      <CheckCircle2 className="h-6 w-6 text-[#FFD000]" strokeWidth={3} />
                      <span className="text-xl font-black uppercase tracking-tighter group-hover/item:translate-x-2 transition-transform">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="hidden lg:block text-[200px] leading-none opacity-10 font-black fonzo-heading select-none">123</div>
            </div>
          </section>

          {/* Important Info Bottom */}
          <section className="text-center">
            <div className="inline-flex items-center gap-4 bg-[#FFD000]/20 border border-[#FFD000]/30 px-8 py-4 rounded-full mb-12">
              <AlertCircle className="h-6 w-6 text-[#0066CC]" />
              <span className="text-[#1a1a2e] font-black uppercase tracking-[0.2em] text-sm">Important Delivery Notes</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              {[
                "No PO Boxes",
                "Estimates Only",
                "Signature Needed",
                "Remote Fees Apply"
              ].map((note, idx) => (
                <div key={idx} className="bg-[#F0F2F5] p-6 rounded-3xl border border-gray-200 group hover:border-[#0066CC]/40 transition-all">
                  <p className="text-gray-500 group-hover:text-[#1a1a2e] font-black uppercase text-xs tracking-[0.2em] transition-colors">{note}</p>
                </div>
              ))}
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
