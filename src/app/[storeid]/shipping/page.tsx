import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Truck, Package, Clock, MapPin } from 'lucide-react';

interface ShippingPageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: ShippingPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Shipping Information | ${storeName}`,
    description: `Delivery and shipping information for ${storeName}`,
  };
}

export default async function ShippingPage({ params }: ShippingPageProps) {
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

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Shipping Information</h1>
        <p className="text-gray-600 mb-12">Everything you need to know about our delivery service</p>

        <div className="space-y-8">
          {/* Shipping Options */}
          <section className="bg-gray-50 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Delivery Options</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg border-2 border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Truck className="h-8 w-8 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-gray-900">Standard Delivery</h3>
                    <p className="text-sm text-gray-600">3-5 business days</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-2">£4.99</p>
                <p className="text-sm text-gray-600">Free on orders over £30</p>
              </div>

              <div className="bg-white p-6 rounded-lg border-2 border-blue-600">
                <div className="flex items-center gap-3 mb-4">
                  <Package className="h-8 w-8 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-gray-900">Express Delivery</h3>
                    <p className="text-sm text-gray-600">1-2 business days</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900 mb-2">£9.99</p>
                <p className="text-sm text-gray-600">Order before 2pm</p>
              </div>
            </div>
          </section>

          {/* Delivery Areas */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Delivery Areas</h2>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-start gap-3 mb-4">
                <MapPin className="h-6 w-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">UK Mainland</h3>
                  <p className="text-gray-700 leading-relaxed">
                    We deliver to all UK mainland addresses. Scottish Highlands and Islands may incur additional charges and extended delivery times.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Processing Times */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Processing</h2>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="flex items-start gap-3">
                <Clock className="h-6 w-6 text-blue-600 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Processing Time</h3>
                  <p className="text-gray-700 leading-relaxed mb-4">
                    Orders are typically processed within 1-2 business days. Orders placed on weekends or bank holidays will be processed on the next business day.
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    You'll receive a confirmation email once your order ships, including tracking information.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Tracking */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Tracking</h2>
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-gray-700 leading-relaxed mb-4">
                Once your order has been dispatched, you'll receive a tracking number via email. You can track your order by:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Logging into your account and viewing order history</li>
                <li>Using the tracking link provided in your shipping confirmation email</li>
                <li>Contacting our customer service team</li>
              </ul>
            </div>
          </section>

          {/* Important Notes */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Important Information</h2>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Delivery times are estimates and not guaranteed</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Someone must be available to sign for the delivery</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>We cannot deliver to PO Boxes</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Additional charges may apply for remote areas</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

