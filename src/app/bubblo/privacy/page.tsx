import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Privacy Policy | ${storeName}`,
    description: `Privacy Policy for ${storeName}`,
  };
}

export default async function PrivacyPage() {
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
          <h1 className="text-5xl md:text-6xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">Privacy Policy 🔒</h1>
          <p className="text-xl md:text-2xl font-bold text-[#0F140A]">
            Your data, our promise - we keep it safe! 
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

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Introduction 👋</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              {store.name} ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and make purchases.
            </p>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Information We Collect 📋</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              We collect information that you provide directly to us, including:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Name and contact information (email address, phone number)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Billing and delivery addresses</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Payment information (processed securely via Stripe)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Order history and preferences</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Account credentials</span>
              </li>
            </ul>
          </section>

          <section className="bg-[#fefefe] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">How We Use Your Information 🎯</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              We use the information we collect to:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Process and fulfill your orders</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Communicate with you about your orders and account</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Send you marketing communications (with your consent)</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Improve our website and customer service</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span>Prevent fraud and ensure security</span>
              </li>
            </ul>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">Data Protection 🛡️</h2>
            <p className="text-lg leading-relaxed font-bold text-[#0F140A]">
              We implement appropriate technical and organizational measures to protect your personal data against unauthorized or unlawful processing, accidental loss, destruction, or damage. Your payment information is processed securely through Stripe and we do not store full card details.
            </p>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Your Rights ✊</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              Under UK GDPR, you have the right to:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✓</span>
                <span>Access your personal data</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✓</span>
                <span>Correct inaccurate data</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✓</span>
                <span>Request deletion of your data</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✓</span>
                <span>Object to processing of your data</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✓</span>
                <span>Data portability</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">✓</span>
                <span>Withdraw consent at any time</span>
              </li>
            </ul>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#fefefe] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Cookies 🍪</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We use cookies to enhance your browsing experience and analyze website traffic. You can control cookie preferences through your browser settings. See our{' '}
              <Link href={`/${store.slug}/cookies`} className="text-[#FF4A5D] hover:text-[#FFFFFF] underline font-black transition-colors">
                Cookie Policy
              </Link>{' '}
              for more information.
            </p>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Company Information 🏢</h2>
            <div className="text-lg text-[#0F140A] leading-relaxed font-bold space-y-2">
              <p><strong>Fairway Distribution Ltd</strong></p>
              <p>Company number: 12957989</p>
              <p>Registered Address: 26 Chorley New Road, Bolton, United Kingdom, BL1 4AP</p>
            </div>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg text-center">
            <h2 className="text-3xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">Questions About Privacy? 🤔</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold text-[#0F140A]">
              If you have any questions about this Privacy Policy, reach out:
            </p>
            <a 
              href={`mailto:privacy@drinkbubblo.com`} 
              className="inline-block bg-white text-[#FF4A5D] hover:bg-[#FFEE3E] hover:text-[#0F140A] font-black text-xl px-8 py-4 rounded-full transition-all shadow-xl hover:shadow-2xl uppercase"
            >
              privacy@drinkbubblo.com
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}

