import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

interface TermsOfServicePageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: TermsOfServicePageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Terms of Service | ${storeName}`,
    description: `Terms of Service for ${storeName}`,
  };
}

export default async function TermsOfServicePage({ params }: TermsOfServicePageProps) {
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
      <div className="bg-[#8BD2FC] py-16 text-center text-[#0F140A]">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black mb-4 uppercase font-zalando">Terms of Service ⚖️</h1>
          <p className="text-xl md:text-2xl font-bold">
            The legal stuff (but we made it less boring!)
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href={`/${store.slug}`} className="inline-flex items-center gap-2 text-[#FF4A5D] hover:text-[#0F140A] font-bold transition-colors mb-8 text-lg">
          ← Back to Shop
        </Link>

        <div className="space-y-8">
          <div className="bg-[#FFEE3E] rounded-2xl p-6 text-center">
            <p className="text-lg text-[#0F140A] font-bold">
              Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FF4A5D] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">1. Use of Service 🎯</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              You must be at least 18 years old to use this service. By using {store.name}, you represent that you are of legal age to form a binding contract and meet all eligibility requirements.
            </p>
          </section>

          <section className="bg-[#8BD2FC] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">2. Account Registration 📝</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              When you create an account with us, you must:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Provide accurate and complete information</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Maintain the security of your password</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Accept responsibility for all activities under your account</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Notify us immediately of any unauthorized access</span>
              </li>
            </ul>
          </section>

          <section className="bg-[#FFEE3E] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">3. Intellectual Property ©️</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              All content on this website, including text, graphics, logos, images, and software, is the property of {store.name} or its content suppliers and is protected by UK and international copyright laws. You may not reproduce, distribute, or create derivative works without our express written permission.
            </p>
          </section>

          <section className="bg-[#FF4A5D] rounded-2xl p-8 shadow-lg text-white">
            <h2 className="text-3xl font-black mb-4 uppercase font-zalando">4. Prohibited Activities 🚫</h2>
            <p className="text-lg leading-relaxed mb-4 font-bold">
              You agree not to:
            </p>
            <ul className="space-y-3 text-lg font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FFEE3E] text-2xl font-black">✗</span>
                <span>Use the service for any illegal purpose</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FFEE3E] text-2xl font-black">✗</span>
                <span>Attempt to interfere with the proper functioning of the website</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FFEE3E] text-2xl font-black">✗</span>
                <span>Engage in any automated use of the system</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FFEE3E] text-2xl font-black">✗</span>
                <span>Impersonate any person or entity</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FFEE3E] text-2xl font-black">✗</span>
                <span>Upload viruses or malicious code</span>
              </li>
            </ul>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#8BD2FC] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">5. Product Information 📦</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We strive to provide accurate product descriptions and images. However, we do not warrant that product descriptions, pricing, or other content is accurate, complete, reliable, current, or error-free.
            </p>
          </section>

          <section className="bg-[#8BD2FC] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">6. Disclaimers ⚠️</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              The service is provided "as is" and "as available" without any warranties of any kind, either express or implied. We do not guarantee uninterrupted, timely, secure, or error-free service.
            </p>
          </section>

          <section className="bg-[#FFEE3E] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">7. Modifications 🔄</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We reserve the right to modify or discontinue the service at any time without notice. We may also revise these Terms of Service at any time. Continued use of the service constitutes acceptance of revised terms.
            </p>
          </section>

          <section className="bg-[#FF4A5D] rounded-2xl p-8 shadow-lg text-white text-center">
            <h2 className="text-3xl font-black mb-4 uppercase font-zalando">8. Questions? Let's Talk! 💬</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold">
              For questions about these Terms of Service, get in touch:
            </p>
            <a 
              href={`mailto:hello@bubblodrinks.com`} 
              className="inline-block bg-white text-[#FF4A5D] hover:bg-[#FFEE3E] hover:text-[#0F140A] font-black text-xl px-8 py-4 rounded-full transition-all shadow-xl hover:shadow-2xl uppercase"
            >
              hello@bubblodrinks.com
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}

