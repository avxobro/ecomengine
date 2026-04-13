import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import { CheckCircle, Package, Mail, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stripe } from '@/lib/stripe';
import ClearCartOnMount from './ClearCartOnMount';
import CharityProcessor from './CharityProcessor';

interface OrderConfirmationPageProps {
  searchParams: Promise<{ order?: string; session_id?: string }>;
}

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

  return {
    title: `Order Confirmed | ${storeName}`,
    description: `Your order has been confirmed`,
  };
}

export default async function OrderConfirmationPage({ searchParams }: OrderConfirmationPageProps) {
  const { order: orderNumber, session_id } = await searchParams;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  let order: any;

  // Process Stripe Session
  if (session_id) {
    try {
      const session = await stripe.checkout.sessions.retrieve(session_id);
      const paymentIntentId = typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.payment_intent?.id || session.id;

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
        return (
          <div className="bg-white min-h-screen text-[#1a1a2e] flex items-center justify-center p-4">
            <div className="bg-[#F0F2F5] rounded-[48px] border border-gray-200 p-12 max-w-md text-center shadow-lg relative overflow-hidden">
              <div className="bg-white w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-md animate-pulse">
                <Package className="h-12 w-12 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h1 className="text-4xl text-[#1a1a2e] mb-6 uppercase fonzo-heading leading-tight">
                Processing <br /><span className="text-[#0066CC]">Your Order</span>
              </h1>
              <p className="text-xl text-gray-500 font-bold tracking-tighter mb-10 leading-relaxed uppercase">
                Payment successful! We're just finalizing your order. Check your email shortly.
              </p>
              <Link href={`/${store.slug}/account/dashboard`}>
                <button className="w-full bg-[#0066CC] text-white hover:bg-[#004999] px-8 py-5 rounded-full fonzo-font text-lg transition-all shadow-lg uppercase">
                  View Order Hub
                </button>
              </Link>
            </div>
          </div>
        );
      }
    } catch (error: any) {
      console.error('Error retrieving Stripe session or Order:', error);
      return (
        <div className="bg-white min-h-screen text-[#1a1a2e] flex items-center justify-center p-4">
          <div className="bg-[#F0F2F5] rounded-[48px] border border-gray-200 p-12 max-w-md text-center relative">
            <div className="bg-white w-20 h-20 rounded-[28px] flex items-center justify-center mx-auto mb-8">
              <Package className="h-10 w-10 text-gray-400" />
            </div>
            <h1 className="text-3xl text-[#1a1a2e] mb-4 uppercase fonzo-heading">Order Received</h1>
            <p className="text-lg text-gray-500 font-bold mb-10 uppercase tracking-tighter">
              We received your request, but couldn't retrieve the order details. Check your inbox for the confirmation email.
            </p>
            <Link href={`/${store.slug}/account/dashboard`}>
              <button className="w-full bg-[#F0F2F5] text-[#1a1a2e] hover:bg-[#0066CC] hover:text-white py-5 rounded-full fonzo-font uppercase transition-all border border-gray-200">
                Check Status
              </button>
            </Link>
          </div>
        </div>
      );
    }
  } else if (orderNumber) {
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

    order = orderResult.rows[0];
  } else {
    notFound();
  }

  return (
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      <ClearCartOnMount />
      <CharityProcessor orderId={order.id} storeId={store.id} />

      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#F0F2F5]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#0066CC]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#FFD000]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center justify-center w-28 h-28 bg-white rounded-[40px] mb-10 border border-[#0066CC]/30 shadow-lg">
            <CheckCircle className="h-14 w-14 text-[#0066CC] drop-shadow-[0_0_15px_rgba(0,102,204,0.3)]" strokeWidth={3} />
          </div>

          <h1 className="text-6xl md:text-8xl lg:text-9xl text-[#1a1a2e] mb-8 leading-none fonzo-heading uppercase">
            Order <span className="text-[#0066CC]">Confirmed!</span>
          </h1>
          <p className="text-2xl fonzo-font text-gray-500 mb-4 uppercase tracking-tighter">
            Thank you for your order, {order.name}!
          </p>
          <div className="bg-white/80 backdrop-blur-md px-8 py-3 rounded-full inline-block border border-gray-200">
            <p className="text-sm fonzo-font text-[#1a1a2e] uppercase tracking-widest">
              Confirmation sent to <span className="text-[#0066CC]">{order.email}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 pb-32 relative z-10">
        <div className="grid lg:grid-cols-1 gap-12">
          {/* Info Hub */}
          <div className="bg-white rounded-[60px] border border-gray-200 p-10 md:p-16 shadow-sm relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-center justify-between mb-16 pb-12 border-b border-gray-200">
              <div className="text-center md:text-left mb-8 md:mb-0">
                <p className="text-xs fonzo-font text-gray-400 uppercase tracking-[0.4em] mb-2">Order Number</p>
                <h2 className="text-5xl md:text-6xl text-[#1a1a2e] uppercase fonzo-heading leading-none">#{order.order_number}</h2>
              </div>
              <div className="text-center md:text-right">
                <p className="text-xs fonzo-font text-gray-400 uppercase tracking-[0.4em] mb-2">Total Amount</p>
                <h2 className="text-5xl md:text-6xl text-[#0066CC] uppercase fonzo-heading leading-none">£{parseFloat(order.total_amount).toFixed(2)}</h2>
              </div>
            </div>

            <div className="space-y-12">
              <div className="flex items-center gap-6">
                <div className="bg-[#F0F2F5] p-5 rounded-2xl">
                  <Package className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
                </div>
                <h3 className="text-3xl text-[#1a1a2e] uppercase fonzo-heading">What Happens Next</h3>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { step: "01", title: "Processing", desc: "Our team is preparing your order right now.", color: "#0066CC" },
                  { step: "02", title: "Shipping", desc: "Tracking details will be sent on dispatch.", color: "#FFD000" },
                  { step: "03", title: "Delivery", desc: "Arrival at your address within 2-3 business days.", color: "#004999" }
                ].map((item, i) => (
                  <div key={i} className="bg-[#F0F2F5] p-10 rounded-[40px] border border-gray-200 hover:border-[#0066CC]/30 transition-all group">
                    <span className="text-3xl fonzo-heading mb-4 block" style={{ color: item.color }}>{item.step}</span>
                    <h4 className="text-lg fonzo-font text-[#1a1a2e] uppercase mb-3 tracking-tighter">{item.title}</h4>
                    <p className="text-sm text-gray-500 font-bold tracking-tighter leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-[#0066CC] text-white p-10 rounded-[40px] flex flex-col md:flex-row items-center gap-8 shadow-lg">
                <div className="bg-[#004999] p-5 rounded-2xl flex-shrink-0">
                  <Mail className="h-10 w-10 text-white" strokeWidth={3} />
                </div>
                <div className="text-center md:text-left">
                  <h4 className="text-xl fonzo-font uppercase tracking-tighter mb-2">Check Your Inbox</h4>
                  <p className="fonzo-font uppercase tracking-tighter text-white/70">
                    We've sent a confirmation email to you. Check your spam if it's missing.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Zone */}
          <div className="flex flex-col md:flex-row gap-8">
            <Link href="/fonzo" className="flex-1">
              <button className="w-full h-24 bg-[#FFD000] hover:bg-[#0066CC] text-[#1a1a2e] hover:text-white fonzo-heading text-2xl rounded-full shadow-lg transition-all uppercase flex items-center justify-center gap-4 group active:scale-95">
                Keep Shopping
                <ShoppingBag className="h-6 w-6 group-hover:scale-110 transition-transform" />
              </button>
            </Link>
            <Link href="/fonzo/account/dashboard" className="flex-1">
              <button className="w-full h-24 bg-white hover:bg-[#0066CC] text-[#1a1a2e] hover:text-white fonzo-heading text-2xl rounded-full border border-gray-200 shadow-lg transition-all uppercase flex items-center justify-center gap-4 group active:scale-95">
                Order Dashboard
                <ArrowRight className="h-6 w-6 group-hover:translate-x-2 transition-transform" />
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer Bottom Padding */}
      <div className="pb-32"></div>
    </div>
  );
}
