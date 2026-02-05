import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { CheckCircle, Package, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stripe } from '@/lib/stripe';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import ClearCartOnMount from './ClearCartOnMount';
import CharityProcessor from './CharityProcessor';

interface OrderConfirmationPageProps {
  searchParams: Promise<{ order?: string; session_id?: string }>;
}

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Order Confirmed | ${storeName}`,
    description: `Your order has been confirmed`,
  };
}

export default async function OrderConfirmationPage({ searchParams }: OrderConfirmationPageProps) {
  const { order: orderNumber, session_id } = await searchParams;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  let order: any;

  // If session_id is provided (from Stripe), retrieve session and find order
  if (session_id) {
    try {
      console.log('DEBUG: retrieving session', session_id);

      // Retrieve the Stripe checkout session to get payment_intent
      const session = await stripe.checkout.sessions.retrieve(session_id);

      // Get the payment intent ID from the session
      const paymentIntentId = typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id || session.id;

      // Find order by payment intent ID (or session ID as fallback)
      const orderResult = await pool.query(
        `SELECT o.*, c.email, c.name
         FROM orders o
         JOIN customers c ON o.customer_id = c.id
         JOIN payments p ON p.order_id = o.id
         WHERE p.stripe_payment_id = $1 AND o.store_id = $2
         ORDER BY o.created_at DESC
         LIMIT 1`,
        [paymentIntentId, store.id]
      );

      if (orderResult.rows.length > 0) {
        order = orderResult.rows[0];
      } else {
        // Order might not be created yet by webhook, show pending message
        // THIS IS NORMAL during high load or webhook latency
        return (
          <div className="bg-[#FFFFFF] min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 border-4 border-[#0F140A] max-w-md text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-[#FFEE3E] rounded-full mb-4 border-4 border-[#0F140A]">
                <Package className="h-8 w-8 text-[#0F140A]" />
              </div>
              <h1 className="text-2xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">
                Processing Your Order
              </h1>
              <p className="text-sm font-bold text-[#0F140A] mb-6">
                Your payment was successful! We're processing your order. You'll receive a confirmation email shortly.
              </p>
              <Link href={`/${store.slug}/account/dashboard`}>
                <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase">
                  View My Orders
                </Button>
              </Link>
            </div>
          </div>
        );
      }
    } catch (error: any) {
      console.error('Error retrieving Stripe session or Order:', error);

      // If the session ID is invalid locally (e.g. test mode vs live mode mismatch), we might end up here.
      // But we shouldn't show a 404 if the user just paid.
      // We will show the processing screen but with a generic message if we can't verify details.

      return (
        <div className="bg-[#FFFFFF] min-h-screen flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border-4 border-[#0F140A] max-w-md text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500 rounded-full mb-4 border-4 border-[#0F140A]">
              <Package className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">
              Order Received
            </h1>
            <p className="text-sm font-bold text-[#0F140A] mb-6">
              We received your request, but couldn't retrieve the order details right now. Please check your email for confirmation.
            </p>
            <Link href={`/${store.slug}/account/dashboard`}>
              <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase">
                Check Order Status
              </Button>
            </Link>
          </div>
        </div>
      );
    }
  } else if (orderNumber) {
    // Legacy support: find by order number
    console.log(`Looking up order by number: ${orderNumber}`);

    // Normalize order number (handle URI encoding or extra spaces if needed)
    // The query usually expects exact match, but let's be careful
    const orderResult = await pool.query(
      `SELECT o.*, c.email, c.name
       FROM orders o
       JOIN customers c ON o.customer_id = c.id
       WHERE o.order_number = $1 AND o.store_id = $2`,
      [orderNumber, store.id]
    );

    if (orderResult.rows.length === 0) {
      console.warn(`Order not found: ${orderNumber} for store ${store.id}`);
      return (
        <div className="bg-[#FFFFFF] min-h-screen flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border-4 border-[#0F140A] max-w-md text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500 rounded-full mb-4 border-4 border-[#0F140A]">
              <Package className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">
              Order Not Found
            </h1>
            <p className="text-sm font-bold text-[#0F140A] mb-6">
              We couldn't find order <span className="font-mono bg-gray-100 px-1 rounded">{orderNumber}</span>. Please check the number and try again.
            </p>
            <Link href={`/${store.slug}/account/dashboard`}>
              <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase">
                View My Orders
              </Button>
            </Link>
          </div>
        </div>
      );
    }

    order = orderResult.rows[0];
  } else {
    // No order ID and no Session ID
    notFound();
  }

  return (
    <div className="bg-[#FFFFFF]">
      <ClearCartOnMount />
      <CharityProcessor orderId={order.id} storeId={store.id} />
      {/* Hero Section */}
      <div className="bg-[#FFEE3E] py-16 text-center border-b-4 border-[#0F140A]">
        <div className="max-w-3xl mx-auto px-4">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-[#FFFFFF] rounded-full mb-6 border-4 border-[#0F140A]">
            <CheckCircle className="h-14 w-14 text-[#0F140A]" strokeWidth={2.5} />
          </div>

          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Order Confirmed!</h1>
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
              <p className="text-3xl font-black text-[#0F140A] uppercase bubblo-heading">#{order.order_number}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Total</p>
              <p className="text-3xl font-black text-[#FF4A5D] bubblo-heading">
                £{parseFloat(order.total_amount).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {/* What's Next */}
            <div>
              <h2 className="text-2xl font-black text-[#0F140A] mb-6 flex items-center gap-3 uppercase bubblo-heading">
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

                <div className="flex gap-4 bg-[#FFFFFF] p-4 rounded-xl">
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
                    <p className="text-sm font-bold text-[#0F140A]">Your order arrives within 2 business days</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Confirmation */}
            <div className="bg-[#FFFFFF] border-4 border-[#0F140A] p-6 rounded-xl flex items-start gap-4">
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
          <Link href="/bubblo" className="flex-1">
            <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase py-6 text-lg">
              Continue Shopping
            </Button>
          </Link>

          <Link href="/bubblo/account/dashboard" className="flex-1">
            <Button className="w-full bg-[#FFEE3E] hover:bg-[#FFFFFF] text-[#0F140A] font-black uppercase py-6 text-lg border-4 border-[#0F140A]">
              View My Orders
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

