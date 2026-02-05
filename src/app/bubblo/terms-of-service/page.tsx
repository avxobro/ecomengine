import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Terms of Service | ${storeName}`,
    description: `Terms of Service for ${storeName}`,
  };
}

export default async function TermsOfServicePage() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-white font-alan">
      {/* Hero Section */}
      <div className="relative bg-[#E8E6FF] py-16 pb-24 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h1 className="text-5xl md:text-6xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">Terms of Service</h1>
          <p className="text-xl md:text-2xl font-bold text-[#0F140A]">
            The legal stuff (but we made it less boring!)
          </p>
        </div>
        
        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white"/>
          </svg>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-8">
          <div className="bg-[#fefefe] rounded-2xl p-6 text-center">
            <p className="text-lg text-[#0F140A] font-bold">
              Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">1. Use of Service 🎯</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              You must be at least 18 years old to use this service. By using {store.name}, you represent that you are of legal age to form a binding contract and meet all eligibility requirements.
            </p>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">2. Account Registration 📝</h2>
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

          <section className="bg-[#fefefe] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">3. Intellectual Property ©️</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              All content on this website, including text, graphics, logos, images, and software, is the property of {store.name} or its content suppliers and is protected by UK and international copyright laws. You may not reproduce, distribute, or create derivative works without our express written permission.
            </p>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">4. Prohibited Activities 🚫</h2>
            <p className="text-lg leading-relaxed mb-4 font-bold text-[#0F140A]">
              You agree not to:
            </p>
            <ul className="space-y-3 text-lg font-bold text-[#0F140A]">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✗</span>
                <span>Use the service for any illegal purpose</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✗</span>
                <span>Attempt to interfere with the proper functioning of the website</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✗</span>
                <span>Engage in any automated use of the system</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✗</span>
                <span>Impersonate any person or entity</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✗</span>
                <span>Upload viruses or malicious code</span>
              </li>
            </ul>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">5. Product Information 📦</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We strive to provide accurate product descriptions and images. However, we do not warrant that product descriptions, pricing, or other content is accurate, complete, reliable, current, or error-free.
            </p>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">6. Disclaimers ⚠️</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              The service is provided "as is" and "as available" without any warranties of any kind, either express or implied. We do not guarantee uninterrupted, timely, secure, or error-free service.
            </p>
          </section>

          <section className="bg-[#fefefe] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">7. Modifications 🔄</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We reserve the right to modify or discontinue the service at any time without notice. We may also revise these Terms of Service at any time. Continued use of the service constitutes acceptance of revised terms.
            </p>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#fefefe] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">9. Company Information 🏢</h2>
            <div className="text-lg text-[#0F140A] leading-relaxed font-bold space-y-2">
              <p><strong>Fairway Distribution Ltd</strong></p>
              <p>Company number: 12957989</p>
              <p>Registered Address: 26 Chorley New Road, Bolton, United Kingdom, BL1 4AP</p>
            </div>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg text-center">
            <h2 className="text-3xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">10. Questions? Let's Talk! 💬</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold text-[#0F140A]">
              For questions about these Terms of Service, get in touch:
            </p>
            <a 
              href={`mailto:hello@drinkbubblo.com`} 
              className="inline-block bg-white text-[#FF4A5D] hover:bg-[#FFEE3E] hover:text-[#0F140A] font-black text-xl px-8 py-4 rounded-full transition-all shadow-xl hover:shadow-2xl uppercase"
            >
              hello@drinkbubblo.com
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}

