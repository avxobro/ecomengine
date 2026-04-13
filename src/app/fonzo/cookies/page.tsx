import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Cookie, Settings, BarChart, ShieldCheck, ArrowRight, Info } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Cookie Policy | ${storeName}`,
    description: `Cookie Policy for ${storeName}`,
  };
}

export default async function CookiesPage() {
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
            Cookie <span className="text-[#FFD000]">Policy</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            The lowdown on cookies (not the tasty kind!)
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
              <div className="bg-white p-5 rounded-2xl group-hover:bg-[#0066CC] transition-colors shadow-sm">
                <Info className="h-8 w-8 text-[#0066CC] group-hover:text-white" strokeWidth={3} />
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] uppercase fonzo-heading leading-tight">What <br /><span className="text-[#0066CC]">Are Cookies?</span></h2>
            </div>
            <p className="text-xl text-gray-500 leading-relaxed font-bold uppercase tracking-tighter">
              Cookies are small data files placed on your device when you browse our site. They help us remember your preferences, keep you logged in, and ensure the site works smoothly.
            </p>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-12 uppercase fonzo-heading leading-tight underline decoration-[#0066CC]">How We Use Them</h2>

            <div className="grid gap-8">
              {[
                { icon: ShieldCheck, title: "Essential", desc: "Required for checkout, account security, and basic site functionality. These cannot be disabled." },
                { icon: Settings, title: "Functional", desc: "Remembers your preferences so you don't have to repeat yourself each visit." },
                { icon: BarChart, title: "Analytics", desc: "Helps us understand which pages are popular and where we can improve your experience." }
              ].map((item, idx) => (
                <div key={idx} className="bg-white p-10 rounded-[40px] border border-gray-200 hover:border-[#0066CC]/30 transition-all flex flex-col md:flex-row gap-8 items-start">
                  <div className="bg-[#F0F2F5] p-5 rounded-2xl border border-gray-200">
                    <item.icon className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#1a1a2e] mb-4 uppercase fonzo-heading">{item.title}</h3>
                    <p className="text-lg text-gray-500 font-bold uppercase tracking-tighter leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-[#0066CC] text-white rounded-[48px] p-10 md:p-16 shadow-lg">
            <div className="flex items-center gap-6 mb-8">
              <Cookie className="h-10 w-10 text-[#FFD000]" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black uppercase fonzo-heading leading-tight">Managing Cookies</h2>
            </div>
            <p className="text-xl leading-relaxed font-black uppercase tracking-tighter mb-8">
              You're in control. You can delete cookies or block them in your browser settings. Just note that disabling some cookies may affect the shopping experience.
            </p>
            <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-[#FFD000] w-1/3"></div>
            </div>
          </section>

          <section className="bg-[#F0F2F5] rounded-[48px] p-10 md:p-16 border border-gray-200">
            <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] mb-10 uppercase fonzo-heading">Third-Party <span className="text-[#0066CC]">Cookies</span></h2>
            <div className="space-y-6">
              {[
                { tag: "Stripe", text: "Secure payment processing and fraud prevention." },
                { tag: "Cloudflare", text: "Performance and security infrastructure." }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-6 bg-white p-6 rounded-3xl border border-gray-200">
                  <span className="bg-[#0066CC] text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{item.tag}</span>
                  <p className="text-lg text-gray-500 font-bold uppercase tracking-tighter">{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#FFD000] text-[#1a1a2e] rounded-[60px] p-12 md:p-20 shadow-lg">
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase fonzo-heading leading-tight">Policy <br />Questions?</h2>
              <p className="text-xl md:text-2xl font-black uppercase tracking-tighter mb-12">
                Want more detail on how we handle your cookie data? Get in touch.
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

        {/* Footer Link */}
        <div className="mt-40 text-center pb-20">
          <Link href="/fonzo" className="text-gray-400 font-black uppercase tracking-widest hover:text-[#0066CC] transition-colors">
            Back To Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
