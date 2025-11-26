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
    <div className="bg-white font-alan">
      {/* Hero Section */}
      <div className="bg-[#8BD2FC] py-16 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Shipping Info</h1>
          <p className="text-xl text-[#0F140A] font-bold">Everything you need to know about getting your Bubblo 🚚</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <Link href={`/${store.slug}`} className="text-[#FF4A5D] hover:text-[#0F140A] font-black text-lg mb-8 inline-block transition-colors">
          ← Back to Shop
        </Link>

        <div className="space-y-12">
          {/* Shipping Options */}
          <section className="bg-[#FFEE3E] rounded-2xl p-8 md:p-10 shadow-xl">
            <h2 className="text-4xl font-black text-[#0F140A] mb-8 uppercase font-zalando">Delivery Options</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-2xl border-4 border-[#8BD2FC] shadow-lg hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-[#8BD2FC] p-4 rounded-full">
                    <Truck className="h-10 w-10 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#0F140A] uppercase font-zalando">Standard</h3>
                    <p className="text-base text-gray-600 font-bold">3-5 business days</p>
                  </div>
                </div>
                <p className="text-5xl font-black text-[#FF4A5D] mb-3 font-zalando">£4.99</p>
                <p className="text-lg font-bold text-gray-700">Free on orders over £30! 🎉</p>
              </div>

              <div className="bg-white p-8 rounded-2xl border-4 border-[#FF4A5D] shadow-lg hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-[#FF4A5D] p-4 rounded-full">
                    <Package className="h-10 w-10 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#0F140A] uppercase font-zalando">Express</h3>
                    <p className="text-base text-gray-600 font-bold">1-2 business days</p>
                  </div>
                </div>
                <p className="text-5xl font-black text-[#FF4A5D] mb-3 font-zalando">£9.99</p>
                <p className="text-lg font-bold text-gray-700">Order before 2pm ⚡</p>
              </div>
            </div>
          </section>

          {/* Delivery Areas */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Delivery Areas</h2>
            <div className="bg-white p-8 rounded-2xl border-2 border-[#8BD2FC] shadow-lg">
              <div className="flex items-start gap-4">
                <div className="bg-[#8BD2FC] p-3 rounded-full flex-shrink-0">
                  <MapPin className="h-8 w-8 text-[#0F140A]" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#0F140A] mb-3 uppercase">UK Mainland</h3>
                  <p className="text-lg text-gray-700 leading-relaxed">
                    We deliver to all UK mainland addresses. Scottish Highlands and Islands may incur additional charges and extended delivery times.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Processing Times */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Order Processing</h2>
            <div className="bg-white p-8 rounded-2xl border-2 border-[#FF4A5D] shadow-lg">
              <div className="flex items-start gap-4">
                <div className="bg-[#FF4A5D] p-3 rounded-full flex-shrink-0">
                  <Clock className="h-8 w-8 text-white" strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-[#0F140A] mb-3 uppercase">Processing Time</h3>
                  <p className="text-lg text-gray-700 leading-relaxed mb-4">
                    Orders are typically processed within 1-2 business days. Orders placed on weekends or bank holidays will be processed on the next business day.
                  </p>
                  <p className="text-lg text-gray-700 leading-relaxed">
                    You'll receive a confirmation email once your order ships, including tracking information. 📦
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Tracking */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Order Tracking</h2>
            <div className="bg-[#8BD2FC] p-8 rounded-2xl shadow-lg">
              <p className="text-lg text-[#0F140A] leading-relaxed mb-6 font-bold">
                Once your order has been dispatched, you'll receive a tracking number via email. You can track your order by:
              </p>
              <ul className="space-y-4 text-lg text-[#0F140A]">
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">✓</span>
                  <span className="font-bold">Logging into your account and viewing order history</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">✓</span>
                  <span className="font-bold">Using the tracking link provided in your shipping confirmation email</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">✓</span>
                  <span className="font-bold">Contacting our customer service team</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Important Notes */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Important Info</h2>
            <div className="bg-[#FFEE3E] p-8 rounded-2xl shadow-lg">
              <ul className="space-y-4 text-lg text-[#0F140A]">
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">⚠️</span>
                  <span className="font-bold">Delivery times are estimates and not guaranteed</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">⚠️</span>
                  <span className="font-bold">Someone must be available to sign for the delivery</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">⚠️</span>
                  <span className="font-bold">We cannot deliver to PO Boxes</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#FF4A5D] font-black text-2xl">⚠️</span>
                  <span className="font-bold">Additional charges may apply for remote areas</span>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

