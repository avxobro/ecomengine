import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { Truck, Package, Clock, MapPin } from 'lucide-react';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Shipping Information | ${storeName}`,
    description: `Delivery and shipping information for ${storeName}`,
  };
}

export default async function ShippingPage() {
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
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Shipping Info</h1>
          <p className="text-xl text-[#0F140A] font-bold">Everything you need to know about getting your Bubblo 🚚</p>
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
          {/* Shipping Options */}
          <section>
            <h2 className="text-4xl font-black text-[#0F140A] mb-8 uppercase bubblo-heading">Delivery Options</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#FFF] p-8 rounded-2xl border-4 border-[#FFFFFF] shadow-[0_0_25px_rgba(0,0,0,0.1)] hover:shadow-[0_0_30px_rgba(0,0,0,0.15)] transition-all">
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-[#FFFFFF] p-4 rounded-full">
                    <Truck className="h-10 w-10 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#0F140A] uppercase bubblo-heading">Standard</h3>
                    <p className="text-base text-gray-600 font-bold">2 business days</p>
                  </div>
                </div>
                <p className="text-5xl font-black text-[#FF4A5D] mb-3 bubblo-heading">£4.00</p>
                <p className="text-lg font-bold text-gray-700">Free on orders over £40! 🎉</p>
              </div>

              <div className="bg-[#FFF] p-8 rounded-2xl border-4 border-[#FF4A5D] shadow-lg hover:shadow-xl transition-all">
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-[#FFFFFF] p-4 rounded-full border-2 border-[#0F140A]/5 shadow-sm">
                    <Package className="h-10 w-10 text-[#0F140A]" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-[#0F140A] uppercase bubblo-heading">Express</h3>
                    <p className="text-base text-gray-600 font-bold">1-2 business days</p>
                  </div>
                </div>
                <p className="text-5xl font-black text-[#FF4A5D] mb-3 bubblo-heading">£5.00</p>
                <p className="text-lg font-bold text-gray-700">Order before 2pm ⚡</p>
              </div>
            </div>
          </section>

          {/* Delivery Areas */}
          <section>
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Delivery Areas</h2>
            <div className="bg-[#FFF] p-8 rounded-2xl border-2 border-[#FFFFFF] shadow-lg">
              <div className="flex items-start gap-4">
                <div className="bg-[#FFFFFF] p-3 rounded-full flex-shrink-0">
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
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Order Processing</h2>
            <div className="bg-[#FFF] p-8 rounded-2xl border-2 border-[#FF4A5D] shadow-lg">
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
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Order Tracking</h2>
            <div className="bg-[#FFFFFF] p-8 rounded-2xl shadow-lg">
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
            <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">Important Info</h2>
            <div className="bg-[#ebebeb] p-8 rounded-2xl shadow-lg">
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

