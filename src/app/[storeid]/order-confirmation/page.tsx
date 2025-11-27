import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { CheckCircle, Package, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrderConfirmationPageProps {
  params: Promise<{ storeid: string }>;
  searchParams: Promise<{ order?: string }>;
}

export async function generateMetadata({ params }: OrderConfirmationPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Order Confirmed | ${storeName}`,
    description: `Your order has been confirmed`,
  };
}

export default async function OrderConfirmationPage({ params, searchParams }: OrderConfirmationPageProps) {
  const { storeid } = await params;
  const { order: orderNumber } = await searchParams;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  if (!orderNumber) {
    notFound();
  }

  // Fetch order details
  const orderResult = await pool.query(
    `SELECT o.*, c.email, c.name
     FROM orders o
     JOIN customers c ON o.customer_id = c.id
     WHERE o.order_number = $1 AND o.store_id = $2`,
    [orderNumber, store.id]
  );

  if (orderResult.rows.length === 0) {
    notFound();
  }

  const order = orderResult.rows[0];

  return (
    <div className="bg-[#8BD2FC] min-h-screen">
      {/* Hero Section */}
      <div className="bg-[#FFEE3E] py-16 text-center border-b-4 border-[#0F140A]">
        <div className="max-w-3xl mx-auto px-4">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-[#8BD2FC] rounded-full mb-6 border-4 border-[#0F140A]">
            <CheckCircle className="h-14 w-14 text-[#0F140A]" strokeWidth={2.5} />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Order Confirmed!</h1>
          <p className="text-xl font-bold text-[#0F140A] mb-2">
            Thank you for your order, {order.name}! 🫧
          </p>
          <p className="text-lg font-bold text-[#0F140A]">
            We've sent a confirmation email to <span className="underline">{order.email}</span>
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Order Details Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6 border-4 border-[#0F140A]">
          <div className="flex items-center justify-between mb-6 pb-6 border-b-4 border-[#FFEE3E]">
            <div>
              <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Order Number</p>
              <p className="text-3xl font-black text-[#0F140A] uppercase font-zalando">#{order.order_number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Total</p>
              <p className="text-3xl font-black text-[#FF4A5D] font-zalando">
                £{parseFloat(order.total_amount).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* What's Next */}
            <div>
              <h2 className="text-2xl font-black text-[#0F140A] mb-6 flex items-center gap-3 uppercase font-zalando">
                <Package className="h-6 w-6" />
                What Happens Next?
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4 bg-[#FFEE3E] p-4 rounded-xl">
                  <div className="bg-[#0F140A] text-white font-black w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-lg">
                    1
                  </div>
                  <div>
                    <p className="font-black text-[#0F140A] uppercase mb-1">Order Processing</p>
                    <p className="text-sm font-bold text-[#0F140A]">We're preparing your order for dispatch</p>
                  </div>
                </div>

                <div className="flex gap-4 bg-[#8BD2FC] p-4 rounded-xl">
                  <div className="bg-[#FF4A5D] text-white font-black w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-lg">
                    2
                  </div>
                  <div>
                    <p className="font-black text-[#0F140A] uppercase mb-1">Shipping Notification</p>
                    <p className="text-sm font-bold text-[#0F140A]">You'll receive tracking info via email</p>
                  </div>
                </div>

                <div className="flex gap-4 bg-[#FFEE3E] p-4 rounded-xl">
                  <div className="bg-[#0F140A] text-white font-black w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-lg">
                    3
                  </div>
                  <div>
                    <p className="font-black text-[#0F140A] uppercase mb-1">Delivery</p>
                    <p className="text-sm font-bold text-[#0F140A]">Your order arrives within 3-5 business days</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Confirmation */}
            <div className="bg-[#8BD2FC] border-4 border-[#0F140A] p-6 rounded-xl flex items-start gap-4">
              <Mail className="h-6 w-6 text-[#0F140A] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-black text-[#0F140A] mb-1 uppercase">Confirmation Email Sent</p>
                <p className="text-xs font-bold text-[#0F140A]">
                  Check your inbox for order details and tracking information
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href={`/${store.slug}`} className="flex-1">
            <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase py-6 text-lg">
              Continue Shopping
            </Button>
          </Link>
          
          <Link href={`/${store.slug}/account/dashboard`} className="flex-1">
            <Button className="w-full bg-[#FFEE3E] hover:bg-[#8BD2FC] text-[#0F140A] font-black uppercase py-6 text-lg border-4 border-[#0F140A]">
              View My Orders
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

