import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Cookie, Settings, BarChart, ShieldCheck, ArrowRight, Info } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Cookie Policy | ${storeName}`,
    description: `Cookie Policy for ${storeName}`,
  };
}

export default async function CookiesPage() {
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
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Data Tracks</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Cookie <span className="text-[#FF4A5D]">Policy</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            The lowdown on cookies (not the tasty kind!) 🍪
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
              <div className="bg-black p-5 rounded-2xl group-hover:bg-[#FF4A5D] transition-colors">
                <Info className="h-8 w-8 text-[#FF4A5D] group-hover:text-white" strokeWidth={3} />
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading leading-tight">What the heck <br /><span className="text-[#FF4A5D]">Are Cookies?</span></h2>
            </div>
            <p className="text-xl text-white/50 leading-relaxed font-bold italic uppercase tracking-tighter">
              Cookies are small data packets dropped onto your device when you browse. They help us remember your vibe, keep you logged in, and ensure the bubbles flow smoothly.
            </p>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-12 uppercase italic bubblo-heading leading-tight underline decoration-[#93D1FD]">How We Use 'Em</h2>

            <div className="grid gap-8">
              {[
                { icon: ShieldCheck, title: "Essential 🔐", desc: "Critical for checkout, account security, and basic site physics. Non-negotiable energy." },
                { icon: Settings, title: "Functional ⚙️", desc: "Remembers your preferences so you don't have to keep repeating yourself." },
                { icon: BarChart, title: "Analytics 📊", desc: "Helps us see which flavours are popping off and where we can improve the flow." }
              ].map((item, idx) => (
                <div key={idx} className="bg-black/40 p-10 rounded-[40px] border border-white/5 hover:border-white/20 transition-all flex flex-col md:flex-row gap-8 items-start">
                  <div className="bg-[#1a1f14] p-5 rounded-2xl border border-white/10">
                    <item.icon className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-white mb-4 uppercase italic bubblo-heading">{item.title}</h3>
                    <p className="text-lg text-white/40 font-bold uppercase italic tracking-tighter leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white text-black rounded-[48px] p-10 md:p-16 shadow-3xl transform rotate-1">
            <div className="flex items-center gap-6 mb-8">
              <Cookie className="h-10 w-10 text-black" strokeWidth={3} />
              <h2 className="text-3xl md:text-5xl font-black uppercase italic bubblo-heading leading-tight">Managing Cookies</h2>
            </div>
            <p className="text-xl leading-relaxed font-black uppercase italic tracking-tighter mb-8">
              You're in control. You can nuke cookies or block them in your browser settings. Just know that disabling some might break the shopping experience.
            </p>
            <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden">
              <div className="h-full bg-black w-1/3"></div>
            </div>
          </section>

          <section className="bg-[#1a1f14] rounded-[48px] p-10 md:p-16 border border-white/5">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-10 uppercase italic bubblo-heading">Third-Party <span className="text-[#93D1FD]">Cookies</span></h2>
            <div className="space-y-6">
              {[
                { tag: "Stripe", text: "Secure payment logic & fraud prevention." },
                { tag: "Cloudflare", text: "Global speed & security infrastructure." }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-6 bg-black/20 p-6 rounded-3xl border border-white/5">
                  <span className="bg-[#FF4A5D] text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">{item.tag}</span>
                  <p className="text-lg text-white/40 font-bold uppercase italic tracking-tighter">{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="relative overflow-hidden bg-[#FF4A5D] text-white rounded-[60px] p-12 md:p-20 shadow-2xl">
            <div className="absolute top-0 right-0 p-12 text-9xl leading-none opacity-20 font-black italic select-none">!</div>
            <div className="relative z-10 max-w-2xl">
              <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase italic bubblo-heading leading-tight">Policy <br /><span className="text-black">Questions?</span></h2>
              <p className="text-xl md:text-2xl font-black italic uppercase tracking-tighter mb-12">
                Want a deeper dive into how we handle your cookie data? hit up our team.
              </p>
              <a
                href={`mailto:info@drinkbubblo.com`}
                className="bg-black text-white hover:bg-white hover:text-black px-12 py-6 rounded-full font-black text-xl transition-all shadow-2xl uppercase italic inline-flex items-center gap-4"
              >
                Contact Data Squad
                <ArrowRight className="h-6 w-6" strokeWidth={3} />
              </a>
            </div>
          </section>
        </div>

        {/* Footer Link */}
        <div className="mt-40 text-center pb-20">
          <Link href="/bubblo" className="text-white/20 font-black uppercase italic tracking-widest hover:text-[#93D1FD] transition-colors">
            Return Home 🫧
          </Link>
        </div>
      </div>
    </div>
  );
}
