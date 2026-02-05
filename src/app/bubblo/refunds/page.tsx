import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { RotateCcw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Returns & Refunds | ${storeName}`,
    description: `Returns and refund policy for ${storeName}`,
  };
}

export default async function RefundsPage() {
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
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Returns & Refunds</h1>
          <p className="text-xl text-[#0F140A] font-bold">Our commitment to your satisfaction 💯</p>
        </div>

        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="#FFF7E5" />
          </svg>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="space-y-12">
          {/* 14 Day Return Policy */}
          <section className="bg-[#FFF] border-4 border-[#0F140A] p-8 md:p-10 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.1)]">
            <div className="flex items-start gap-6">
              <div className="bg-[#FFFFFF] p-4 rounded-full flex-shrink-0">
                <RotateCcw className="h-12 w-12 text-[#0F140A]" strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">14-Day Return Policy</h2>
                <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
                  Under the Consumer Contracts Regulations 2013, you have the right to return your purchase within 14 days of receipt for a full refund, no questions asked. 🔄
                </p>
              </div>
            </div>
          </section>

          {/* How to Return */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-8 uppercase bubblo-heading">How to Return an Item</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-6 bg-[#FFF] p-6 rounded-2xl shadow-lg border-2 border-[#FFFFFF]">
                <div className="bg-[#FF4A5D] text-white font-black w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-3xl bubblo-heading">
                  1
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#0F140A] mb-2 uppercase">Contact Us</h3>
                  <p className="text-lg text-gray-700 font-medium">
                    Email us at info@{store.domain || store.slug + '.com'} with your order number and reason for return
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 bg-[#FFF] p-6 rounded-2xl shadow-lg border-2 border-[#FFFFFF]">
                <div className="bg-[#FF4A5D] text-white font-black w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-3xl bubblo-heading">
                  2
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#0F140A] mb-2 uppercase">Pack Your Item</h3>
                  <p className="text-lg text-gray-700 font-medium">
                    Ensure the product is unused and in its original packaging with all tags attached
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 bg-[#FFF] p-6 rounded-2xl shadow-lg border-2 border-[#FFFFFF]">
                <div className="bg-[#FF4A5D] text-white font-black w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-3xl bubblo-heading">
                  3
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#0F140A] mb-2 uppercase">Send It Back</h3>
                  <p className="text-lg text-gray-700 font-medium">
                    Use the return label provided or send to the address in our return confirmation email
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6 bg-[#FFF] p-6 rounded-2xl shadow-lg border-2 border-[#FFFFFF]">
                <div className="bg-[#FF4A5D] text-white font-black w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-3xl bubblo-heading">
                  4
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#0F140A] mb-2 uppercase">Receive Your Refund</h3>
                  <p className="text-lg text-gray-700 font-medium">
                    Refunds are processed within 14 days of receiving your return 💰
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Conditions */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-8 uppercase bubblo-heading">Return Conditions</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#FFFFFF] p-8 rounded-2xl shadow-lg">
                <div className="flex items-start gap-4 mb-4">
                  <CheckCircle className="h-10 w-10 text-[#0F140A] flex-shrink-0" strokeWidth={2.5} />
                  <h3 className="text-2xl font-black text-[#0F140A] uppercase bubblo-heading">Eligible ✓</h3>
                </div>
                <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>Unopened products in original packaging</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>Items returned within 14 days of delivery</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✓</span>
                    <span>Products with proof of purchase</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#FF4A5D] p-8 rounded-2xl shadow-lg">
                <div className="flex items-start gap-4 mb-4">
                  <XCircle className="h-10 w-10 text-white flex-shrink-0" strokeWidth={2.5} />
                  <h3 className="text-2xl font-black text-white uppercase bubblo-heading">Not Eligible ✗</h3>
                </div>
                <ul className="space-y-3 text-lg text-white font-bold">
                  <li className="flex items-start gap-2">
                    <span>✗</span>
                    <span>Opened food and drink products (safety reasons)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✗</span>
                    <span>Products without original packaging</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span>✗</span>
                    <span>Items damaged due to misuse</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Refund Process */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Refund Process</h2>
            <div className="bg-[#FFF] p-8 rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.1)]">
              <p className="text-lg text-[#0F140A] leading-relaxed mb-6 font-bold">
                Once we receive and inspect your return:
              </p>
              <ul className="space-y-4 text-lg text-[#0F140A]">
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">→</span>
                  <span className="font-bold">We'll send you an email confirmation</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">→</span>
                  <span className="font-bold">Approved refunds are processed within 5-10 business days</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">→</span>
                  <span className="font-bold">Refunds are issued to your original payment method</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">→</span>
                  <span className="font-bold">You'll receive an email notification when the refund is processed</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Damaged Items */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Damaged or Defective Items</h2>
            <div className="bg-[#FFF] p-8 rounded-2xl border-4 border-[#FF4A5D] shadow-lg">
              <div className="flex items-start gap-6">
                <div className="bg-[#FF4A5D] p-4 rounded-full flex-shrink-0">
                  <AlertCircle className="h-10 w-10 text-white" strokeWidth={2.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-lg text-gray-700 leading-relaxed mb-4 font-bold">
                    If you receive a damaged or defective product, please contact us immediately at:
                  </p>
                  <a
                    href={`mailto:info@${store.domain || store.slug + '.com'}`}
                    className="text-[#FF4A5D] hover:text-[#0F140A] font-black text-xl underline decoration-2 underline-offset-2 transition-colors break-words inline-block"
                  >
                    info@{store.domain || store.slug + '.com'}
                  </a>
                  <p className="text-lg text-gray-700 leading-relaxed mt-4 font-bold">
                    We'll arrange a replacement or full refund at no cost to you, including return shipping. 📦✨
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="bg-[#FFFFFF] p-8 rounded-2xl shadow-lg text-center">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Questions About Returns?</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-8 font-bold">
              If you have any questions about our returns and refunds policy, please don't hesitate to contact us:
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={`/${store.slug}/contact`} className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white px-8 py-4 rounded-full font-black text-lg transition-all shadow-lg hover:shadow-xl uppercase inline-block">
                Contact Us
              </Link>
              <a
                href={`mailto:info@${store.domain || store.slug + '.com'}`}
                className="bg-white hover:bg-[#FF4A5D] text-[#0F140A] px-8 py-4 rounded-full font-black text-lg border-4 border-[#0F140A] transition-all shadow-lg hover:shadow-xl uppercase inline-block"
              >
                Email Returns Team
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

