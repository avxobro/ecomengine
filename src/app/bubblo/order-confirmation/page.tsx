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
          <div className="bg-[#000000] min-h-screen text-white flex items-center justify-center p-4 font-alan">
            <div className="bg-[#1a1f14] rounded-[48px] border border-white/5 p-12 max-w-md text-center shadow-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 text-7xl opacity-[0.03] italic font-black select-none">HDP</div>
              <div className="bg-black w-24 h-24 rounded-[32px] flex items-center justify-center mx-auto mb-8 shadow-2xl animate-pulse">
                <Package className="h-12 w-12 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h1 className="text-4xl font-black text-white mb-6 uppercase italic bubblo-heading leading-tight">
                Processing <br /><span className="text-[#93D1FD]">The Order</span>
              </h1>
              <p className="text-xl text-white/40 font-bold italic tracking-tighter mb-10 leading-relaxed uppercase">
                Payment successful! We're just locking in the final details. Check your email shortly. 🫧
              </p>
              <Link href={`/${store.slug}/account/dashboard`}>
                <button className="w-full bg-white text-black hover:bg-[#FF4A5D] hover:text-white px-8 py-5 rounded-full font-black text-lg transition-all shadow-xl uppercase italic">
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
        <div className="bg-[#000000] min-h-screen text-white flex items-center justify-center p-4 font-alan">
          <div className="bg-[#1a1f14] rounded-[48px] border border-white/5 p-12 max-w-md text-center relative">
            <div className="bg-black w-20 h-20 rounded-[28px] flex items-center justify-center mx-auto mb-8">
              <Package className="h-10 w-10 text-white/20" />
            </div>
            <h1 className="text-3xl font-black text-white mb-4 uppercase italic bubblo-heading">Order Received</h1>
            <p className="text-lg text-white/40 font-bold italic mb-10 uppercase tracking-tighter">
              We received your request, but couldn't pull the final report. Check your inbox for the confirmation wire.
            </p>
            <Link href={`/${store.slug}/account/dashboard`}>
              <button className="w-full bg-white/5 text-white hover:bg-white hover:text-black py-5 rounded-full font-black uppercase italic transition-all border border-white/10">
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
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      <ClearCartOnMount />
      <CharityProcessor orderId={order.id} storeId={store.id} />

      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="inline-flex items-center justify-center w-28 h-28 bg-[#1a1f14] rounded-[40px] mb-10 border border-[#FF4A5D]/30 shadow-3xl">
            <CheckCircle className="h-14 w-14 text-[#FF4A5D] drop-shadow-[0_0_15px_rgba(255,74,93,0.5)]" strokeWidth={3} />
          </div>

          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            Order <span className="text-[#93D1FD]">Confirmed!</span>
          </h1>
          <p className="text-2xl font-black text-white/50 mb-4 uppercase italic tracking-tighter">
            Thank you for the energy, {order.name}! 🫧
          </p>
          <div className="bg-white/5 backdrop-blur-md px-8 py-3 rounded-full inline-block border border-white/10">
            <p className="text-sm font-black text-white uppercase italic tracking-widest">
              Manifesto sent to <span className="text-[#FF4A5D]">{order.email}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 pb-32 relative z-10">
        <div className="grid lg:grid-cols-1 gap-12">
          {/* Info Hub */}
          <div className="bg-[#1a1f14] rounded-[60px] border border-white/5 p-10 md:p-16 shadow-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 text-9xl opacity-[0.02] italic font-black select-none">DATA</div>

            <div className="flex flex-col md:flex-row items-center justify-between mb-16 pb-12 border-b border-white/5">
              <div className="text-center md:text-left mb-8 md:mb-0">
                <p className="text-xs font-black text-white/30 uppercase tracking-[0.4em] mb-2">Order Signal</p>
                <h2 className="text-5xl md:text-6xl font-black text-white uppercase italic bubblo-heading leading-none">#{order.order_number}</h2>
              </div>
              <div className="text-center md:text-right">
                <p className="text-xs font-black text-white/30 uppercase tracking-[0.4em] mb-2">Final Trade</p>
                <h2 className="text-5xl md:text-6xl font-black text-[#FF4A5D] uppercase italic bubblo-heading leading-none">£{parseFloat(order.total_amount).toFixed(2)}</h2>
              </div>
            </div>

            <div className="space-y-12">
              <div className="flex items-center gap-6">
                <div className="bg-black p-5 rounded-2xl">
                  <Package className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
                </div>
                <h3 className="text-3xl font-black text-white uppercase italic bubblo-heading">The Next Phases</h3>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { step: "01", title: "Allocation", desc: "Warehouse crew is pulling your shipment right now.", color: "#FF4A5D" },
                  { step: "02", title: "Departure", desc: "Scan details will hit your inbox on dispatch.", color: "#93D1FD" },
                  { step: "03", title: "Landing", desc: "Arrival at your coords within 48 business hours.", color: "#FFFFFF" }
                ].map((item, i) => (
                  <div key={i} className="bg-black/40 p-10 rounded-[40px] border border-white/5 hover:border-white/20 transition-all group">
                    <span className="text-3xl font-black italic bubblo-heading mb-4 block" style={{ color: item.color }}>{item.step}</span>
                    <h4 className="text-lg font-black text-white uppercase italic mb-3 tracking-tighter">{item.title}</h4>
                    <p className="text-sm text-white/30 font-bold italic tracking-tighter leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white text-black p-10 rounded-[40px] flex flex-col md:flex-row items-center gap-8 shadow-3xl">
                <div className="bg-black p-5 rounded-2xl flex-shrink-0">
                  <Mail className="h-10 w-10 text-white" strokeWidth={3} />
                </div>
                <div className="text-center md:text-left">
                  <h4 className="text-xl font-black uppercase italic tracking-tighter mb-2">Keep An Eye On Your Screen</h4>
                  <p className="font-bold italic uppercase tracking-tighter text-black/60">
                    We've triggered a confirmation sequence to your email. Check your spam if it's missing.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Zone */}
          <div className="flex flex-col md:flex-row gap-8">
            <Link href="/bubblo" className="flex-1">
              <button className="w-full h-24 bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black font-black text-2xl rounded-full shadow-2xl transition-all uppercase italic flex items-center justify-center gap-4 group active:scale-95">
                Keep Shopping
                <ShoppingBag className="h-6 w-6 group-hover:scale-110 transition-transform" />
              </button>
            </Link>
            <Link href="/bubblo/account/dashboard" className="flex-1">
              <button className="w-full h-24 bg-[#1a1f14] hover:bg-white text-white hover:text-black font-black text-2xl rounded-full border border-white/10 shadow-2xl transition-all uppercase italic flex items-center justify-center gap-4 group active:scale-95">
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
