import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import ContactForm from './ContactForm';
import { Mail, Phone, MapPin, Clock, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Contact Us | ${storeName}`,
    description: `Get in touch with ${storeName} - we're here to help`,
  };
}

export default async function ContactPage() {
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
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Connectivity</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Contact <span className="text-[#FF4A5D]">Us</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Have a question? We'd love to hear from you! 💬
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Contact Information */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#1a1f14] rounded-[48px] border border-white/5 p-10 md:p-12 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 text-8xl opacity-[0.03] group-hover:scale-110 transition-transform select-none">🫧</div>
              <h2 className="text-4xl font-black text-white mb-12 uppercase italic bubblo-heading leading-tight">Get In <br />The <span className="text-[#93D1FD]">Loop</span></h2>

              <div className="space-y-10">
                <div className="flex items-start gap-6 group/item">
                  <div className="bg-black p-5 rounded-3xl shadow-2xl group-hover/item:scale-110 transition-transform">
                    <Mail className="h-8 w-8 text-[#FF4A5D]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] mb-2">Email Us</h3>
                    <a
                      href={`mailto:info@${store.domain || store.slug + '.com'}`}
                      className="text-2xl md:text-3xl font-black text-white hover:text-[#FF4A5D] transition-colors uppercase italic tracking-tighter"
                    >
                      info@bubblo.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-6 group/item">
                  <div className="bg-black p-5 rounded-3xl shadow-2xl group-hover/item:scale-110 transition-transform">
                    <Phone className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] mb-2">Call Us</h3>
                    <p className="text-2xl md:text-3xl font-black text-white uppercase italic tracking-tighter">01706 334 913</p>
                    <p className="text-sm font-black text-white/20 uppercase tracking-widest mt-1 italic">Mon-Fri: 9am-5pm GMT</p>
                  </div>
                </div>

                <div className="flex items-start gap-6 group/item">
                  <div className="bg-black p-5 rounded-3xl shadow-2xl group-hover/item:scale-110 transition-transform">
                    <MapPin className="h-8 w-8 text-white" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] mb-2">Find Us</h3>
                    <p className="text-xl font-black text-white uppercase italic leading-tight tracking-tight">
                      Unit 2, Park Works, <br />River Street, OL10 4AB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Glassmorphism */}
            <div className="bg-[#1a1f14] rounded-[48px] border border-white/5 overflow-hidden p-4 group transition-all hover:border-white/20 shadow-2xl">
              <div className="rounded-[36px] overflow-hidden grayscale contrast-125 group-hover:grayscale-0 transition-all duration-1000 h-[300px]">
                <iframe
                  width="100%"
                  height="100%"
                  src="https://maps.google.com/maps?q=Unit%202%2C%20Park%20Works%2C%20River%2 St%2C%20Heywood%20OL10%204AB&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  className="w-full h-full"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                ></iframe>
              </div>
            </div>
          </div>

          {/* Contact Form Area */}
          <div className="lg:col-span-7">
            <div className="bg-[#1a1f14] rounded-[60px] border border-white/5 p-10 md:p-16 relative overflow-hidden shadow-3xl">
              <div className="absolute top-0 left-0 p-12 text-9xl opacity-[0.02] font-black italic select-none">HI</div>
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-12">
                  <Sparkles className="h-8 w-8 text-[#FF4A5D]" />
                  <h2 className="text-4xl md:text-6xl font-black text-white uppercase italic bubblo-heading leading-tight">Send Us <br />A <span className="text-[#FF4A5D]">Message</span></h2>
                </div>
                <ContactForm storeSlug="bubblo" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-40 text-center">
          <Link
            href="/bubblo"
            className="inline-flex bg-white text-black hover:bg-[#93D1FD] px-16 py-8 rounded-full font-black text-2xl shadow-3xl transition-all flex items-center justify-center gap-6 group active:scale-95 uppercase italic"
          >
            Back To Flavours 🫧
            <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
          </Link>
        </div>
      </div>
    </div>
  );
}
