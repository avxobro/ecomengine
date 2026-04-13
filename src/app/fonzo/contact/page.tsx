import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import ContactForm from './ContactForm';
import { Mail, Phone, MapPin, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Contact Us | ${storeName}`,
    description: `Get in touch with ${storeName} - we're here to help`,
  };
}

export default async function ContactPage() {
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
          <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Get In Touch</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            Contact <span className="text-[#FFD000]">Us</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            Have a question? We'd love to hear from you!
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Contact Information */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[#F0F2F5] rounded-[48px] border border-gray-200 p-10 md:p-12 relative overflow-hidden group">
              <h2 className="text-4xl font-black text-[#1a1a2e] mb-12 uppercase fonzo-heading leading-tight">Get In <br />The <span className="text-[#0066CC]">Loop</span></h2>

              <div className="space-y-10">
                <div className="flex items-start gap-6 group/item">
                  <div className="bg-white p-5 rounded-3xl shadow-md group-hover/item:scale-110 transition-transform">
                    <Mail className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-2">Email Us</h3>
                    <a
                      href={`mailto:info@${store.domain || store.slug + '.com'}`}
                      className="text-2xl md:text-3xl font-black text-[#1a1a2e] hover:text-[#0066CC] transition-colors uppercase tracking-tighter"
                    >
                      info@fonzo.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-6 group/item">
                  <div className="bg-white p-5 rounded-3xl shadow-md group-hover/item:scale-110 transition-transform">
                    <Phone className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-2">Call Us</h3>
                    <p className="text-2xl md:text-3xl font-black text-[#1a1a2e] uppercase tracking-tighter">01706 334 913</p>
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest mt-1">Mon-Fri: 9am-5pm GMT</p>
                  </div>
                </div>

                <div className="flex items-start gap-6 group/item">
                  <div className="bg-white p-5 rounded-3xl shadow-md group-hover/item:scale-110 transition-transform">
                    <MapPin className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.3em] mb-2">Find Us</h3>
                    <p className="text-xl font-black text-[#1a1a2e] uppercase leading-tight tracking-tight">
                      Unit 2, Park Works, <br />River Street, OL10 4AB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="bg-white rounded-[48px] border border-gray-200 overflow-hidden p-4 group transition-all hover:border-[#0066CC]/30 shadow-md">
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
            <div className="bg-[#F0F2F5] rounded-[60px] border border-gray-200 p-10 md:p-16 relative overflow-hidden shadow-lg">
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-12">
                  <h2 className="text-4xl md:text-6xl font-black text-[#1a1a2e] uppercase fonzo-heading leading-tight">Send Us <br />A <span className="text-[#0066CC]">Message</span></h2>
                </div>
                <ContactForm storeSlug="fonzo" />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-40 text-center">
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
  );
}
