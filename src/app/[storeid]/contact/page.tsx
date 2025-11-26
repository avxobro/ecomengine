import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import ContactForm from './ContactForm';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

interface ContactPageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: ContactPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Contact Us | ${storeName}`,
    description: `Get in touch with ${storeName} - we're here to help`,
  };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { storeid } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-white font-alan">
      {/* Hero Section */}
      <div className="bg-[#8BD2FC] py-16 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Contact Us</h1>
          <p className="text-xl text-[#0F140A] font-bold">Have a question? We'd love to hear from you! 💬</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <Link href={`/${store.slug}`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black text-lg mb-8 inline-block transition-colors">
          ← Back to Shop
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div>
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border-2 border-[#FFEE3E]">
              <h2 className="text-3xl font-black text-[#0F140A] mb-8 uppercase font-zalando">Get in Touch</h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-[#8BD2FC] p-4 rounded-full flex-shrink-0">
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
                  <div className="bg-[#FF4A5D] p-4 rounded-full flex-shrink-0">
                    <Phone className="h-8 w-8 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Phone</h3>
                    <p className="text-lg text-gray-700 font-bold">0800 {store.name.toUpperCase()}</p>
                    <p className="text-base text-gray-600 font-medium">Mon-Fri: 9am-5pm GMT</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-[#FFEE3E] p-4 rounded-full flex-shrink-0">
                    <MapPin className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Address</h3>
                    <p className="text-lg text-gray-700 font-bold">United Kingdom 🇬🇧</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-[#8BD2FC] p-4 rounded-full flex-shrink-0">
                    <Clock className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#0F140A] mb-2 uppercase">Business Hours</h3>
                    <p className="text-lg text-gray-700 font-bold">Monday - Friday: 9:00 AM - 5:00 PM</p>
                    <p className="text-lg text-gray-700 font-bold">Saturday: 10:00 AM - 4:00 PM</p>
                    <p className="text-lg text-gray-700 font-bold">Sunday: Closed</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#FF4A5D] border-4 border-[#0F140A] p-8 rounded-2xl shadow-xl">
              <h3 className="text-2xl font-black text-white mb-3 uppercase font-zalando">Quick Response ⚡</h3>
              <p className="text-white text-lg font-bold">
                We typically respond to all inquiries within 24 hours during business days!
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-[#8BD2FC]">
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Send us a Message</h2>
            <ContactForm storeSlug={store.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}

