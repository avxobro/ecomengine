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
    <div className="bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Success Message */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Order Confirmed!</h1>
          <p className="text-xl text-gray-600 mb-2">
            Thank you for your order, {order.name}!
          </p>
          <p className="text-gray-500">
            We've sent a confirmation email to <span className="font-medium">{order.email}</span>
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center justify-between mb-6 pb-6 border-b">
            <div>
              <p className="text-sm text-gray-600 mb-1">Order Number</p>
              <p className="text-2xl font-bold text-gray-900">{order.order_number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Total</p>
              <p className="text-2xl font-bold text-gray-900">
                £{parseFloat(order.total_amount).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* What's Next */}
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="h-5 w-5" />
                What Happens Next?
              </h2>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="bg-gray-800 text-white font-bold w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                    1
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Order Processing</p>
                    <p className="text-sm text-gray-600">We're preparing your order for dispatch</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="bg-gray-800 text-white font-bold w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                    2
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Shipping Notification</p>
                    <p className="text-sm text-gray-600">You'll receive tracking info via email</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="bg-gray-800 text-white font-bold w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                    3
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Delivery</p>
                    <p className="text-sm text-gray-600">Your order arrives within 3-5 business days</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Confirmation */}
            <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
              <Mail className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">Confirmation Email Sent</p>
                <p className="text-xs text-blue-700">
                  Check your inbox for order details and tracking information
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href={`/${store.slug}`} className="flex-1">
            <Button className="w-full bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-900 hover:to-black font-bold py-6">
              Continue Shopping
            </Button>
          </Link>
          
          <Link href={`/${store.slug}/account/dashboard`} className="flex-1">
            <Button variant="outline" className="w-full font-bold py-6">
              View My Orders
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

