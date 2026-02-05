import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import ContactForm from './ContactForm';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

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
    <div className="bg-[#FFF7E5] font-alan">
      {/* Hero Section */}
      <div className="relative bg-[#E8E6FF] pt-16 pb-28 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Contact Us</h1>
          <p className="text-xl text-[#0F140A] font-bold">Have a question? We'd love to hear from you! 💬</p>
        </div>

        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="#FFF7E5" />
          </svg>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div>
            <div className="bg-[#FFF] rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.1)] p-8 mb-6">
              <h2 className="text-3xl font-black text-[#0F140A] mb-8 uppercase bubblo-heading">Get in Touch</h2>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-white p-4 rounded-full flex-shrink-0 border-2 border-[#0F140A]/5 shadow-sm">
                    <Mail className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Email</h3>
                    <a
                      href={`mailto:info@${store.domain || store.slug + '.com'}`}
                      className="text-[#FF4A5D] hover:text-[#0F140A] font-bold text-lg underline decoration-2 underline-offset-2 transition-colors"
                    >
                      info@{store.domain || store.slug + '.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-white p-4 rounded-full flex-shrink-0 border-2 border-[#0F140A]/5 shadow-sm">
                    <Phone className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Phone</h3>
                    <p className="text-lg text-gray-700 font-bold">01706334913</p>
                    <p className="text-base text-gray-600 font-medium">Mon-Fri: 9am-5pm GMT</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-white p-4 rounded-full flex-shrink-0 border-2 border-[#0F140A]/5 shadow-sm">
                    <MapPin className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Address</h3>
                    <p className="text-lg text-gray-700 font-bold">Unit 2, Park Works, River Street, Heywood, OL10 4AB 🇬🇧</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-white p-4 rounded-full flex-shrink-0 border-2 border-[#0F140A]/5 shadow-sm">
                    <Clock className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Business Hours</h3>
                    <p className="text-lg text-gray-700 font-bold">Monday - Friday: 9:00 AM - 5:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#FFF] rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.1)] overflow-hidden min-h-[300px]">
              <iframe
                width="100%"
                height="100%"
                src="https://maps.google.com/maps?q=Unit%202%2C%20Park%20Works%2C%20River%20St%2C%20Heywood%20OL10%204AB&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full min-h-[300px]"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
              ></iframe>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-[#FFF] rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.1)] p-8">
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Send us a Message</h2>
            <ContactForm storeSlug="bubblo" />
          </div>
        </div>
      </div>
    </div>
  );
}

