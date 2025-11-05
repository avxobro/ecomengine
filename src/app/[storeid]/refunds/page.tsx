import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { RotateCcw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface RefundsPageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: RefundsPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Returns & Refunds | ${storeName}`,
    description: `Returns and refund policy for ${storeName}`,
  };
}

export default async function RefundsPage({ params }: RefundsPageProps) {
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
    <div className="bg-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href={`/${store.slug}`} className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to {store.name}
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Returns & Refunds</h1>
        <p className="text-gray-600 mb-12">Our commitment to your satisfaction</p>

        <div className="space-y-8">
          {/* 14 Day Return Policy */}
          <section className="bg-green-50 border-l-4 border-green-600 p-6 rounded">
            <div className="flex items-start gap-4">
              <RotateCcw className="h-8 w-8 text-green-600 flex-shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-green-900 mb-2">14-Day Return Policy</h2>
                <p className="text-green-800 leading-relaxed">
                  Under the Consumer Contracts Regulations 2013, you have the right to return your purchase within 14 days of receipt for a full refund, no questions asked.
                </p>
              </div>
            </div>
          </section>

          {/* How to Return */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">How to Return an Item</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 text-blue-600 font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                  1
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Contact Us</h3>
                  <p className="text-gray-700">
                    Email us at returns@{store.domain || store.slug + '.com'} with your order number and reason for return
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-100 text-blue-600 font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                  2
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Pack Your Item</h3>
                  <p className="text-gray-700">
                    Ensure the product is unused and in its original packaging with all tags attached
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-100 text-blue-600 font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                  3
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Send It Back</h3>
                  <p className="text-gray-700">
                    Use the return label provided or send to the address in our return confirmation email
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-blue-100 text-blue-600 font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0">
                  4
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Receive Your Refund</h3>
                  <p className="text-gray-700">
                    Refunds are processed within 14 days of receiving your return
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Conditions */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Return Conditions</h2>
            
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-lg border-2 border-green-200">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Eligible for Return</h3>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• Unopened products in original packaging</li>
                      <li>• Items returned within 14 days of delivery</li>
                      <li>• Products with proof of purchase</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border-2 border-red-200">
                <div className="flex items-start gap-3">
                  <XCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Not Eligible for Return</h3>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• Opened food and drink products (for safety reasons)</li>
                      <li>• Products without original packaging</li>
                      <li>• Items damaged due to misuse</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Refund Process */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Refund Process</h2>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-gray-700 leading-relaxed mb-4">
                Once we receive and inspect your return:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>We'll send you an email confirmation</li>
                <li>Approved refunds are processed within 5-10 business days</li>
                <li>Refunds are issued to your original payment method</li>
                <li>You'll receive an email notification when the refund is processed</li>
              </ul>
            </div>
          </section>

          {/* Damaged Items */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Damaged or Defective Items</h2>
            <div className="bg-orange-50 p-6 rounded-lg border-l-4 border-orange-600">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-700 leading-relaxed mb-3">
                    If you receive a damaged or defective product, please contact us immediately at:
                  </p>
                  <a 
                    href={`mailto:support@${store.domain || store.slug + '.com'}`}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    support@{store.domain || store.slug + '.com'}
                  </a>
                  <p className="text-gray-700 leading-relaxed mt-3">
                    We'll arrange a replacement or full refund at no cost to you, including return shipping.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="bg-gray-50 p-6 rounded-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Questions About Returns?</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              If you have any questions about our returns and refunds policy, please don't hesitate to contact us:
            </p>
            <div className="flex gap-4">
              <Link href={`/${store.slug}/contact`}>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors">
                  Contact Us
                </button>
              </Link>
              <a 
                href={`mailto:returns@${store.domain || store.slug + '.com'}`}
                className="bg-white hover:bg-gray-50 text-gray-900 px-6 py-3 rounded-lg font-semibold border-2 border-gray-200 transition-colors"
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

