import { notFound, redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import Link from 'next/link';
import { CheckCircle, RefreshCw, Package, Calendar } from 'lucide-react';

export default async function SubscriptionConfirmationPage({
  searchParams
}: {
  searchParams: Promise<{ subscription_id?: string }>
}) {
  const params = await searchParams;
  const sessionOrSubscriptionId = params.subscription_id;

  if (!sessionOrSubscriptionId) {
    notFound();
  }

  // Verify customer is logged in
  const token = await getCustomerCookie();

  if (!token) {
    redirect('/bubblo/account/login');
  }

  const customerAuth = await verifyToken(token);

  if (!customerAuth) {
    redirect('/bubblo/account/login');
  }

  // Try to find subscription by checkout session ID first
  let subscriptionResult = await pool.query(
    `SELECT 
      s.*,
      json_agg(
        json_build_object(
          'product_name', p.name,
          'quantity', si.quantity,
          'price', si.price_at_subscription
        )
      ) as items
     FROM subscriptions s
     LEFT JOIN subscription_items si ON s.id = si.subscription_id
     LEFT JOIN products p ON si.product_id = p.id
     LEFT JOIN checkout_sessions cs ON cs.subscription_id = s.id
     WHERE cs.session_id = $1 AND s.customer_id = $2
     GROUP BY s.id
     LIMIT 1`,
    [sessionOrSubscriptionId, customerAuth.id]
  );

  // If not found by session ID, try by subscription UUID
  if (subscriptionResult.rows.length === 0) {
    try {
      subscriptionResult = await pool.query(
        `SELECT 
          s.*,
          json_agg(
            json_build_object(
              'product_name', p.name,
              'quantity', si.quantity,
              'price', si.price_at_subscription
            )
          ) as items
         FROM subscriptions s
         LEFT JOIN subscription_items si ON s.id = si.subscription_id
         LEFT JOIN products p ON si.product_id = p.id
         WHERE s.id = $1::uuid AND s.customer_id = $2
         GROUP BY s.id
         LIMIT 1`,
        [sessionOrSubscriptionId, customerAuth.id]
      );
    } catch (e) {
      // Not a valid UUID, ignore
    }
  }

  // If still not found, wait a bit and retry by session ID (webhook might still be processing)
  if (subscriptionResult.rows.length === 0) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    subscriptionResult = await pool.query(
      `SELECT 
        s.*,
        json_agg(
          json_build_object(
            'product_name', p.name,
            'quantity', si.quantity,
            'price', si.price_at_subscription
          )
        ) as items
       FROM subscriptions s
       LEFT JOIN subscription_items si ON s.id = si.subscription_id
       LEFT JOIN products p ON si.product_id = p.id
       LEFT JOIN checkout_sessions cs ON cs.subscription_id = s.id
       WHERE cs.session_id = $1 AND s.customer_id = $2
       GROUP BY s.id
       LIMIT 1`,
      [sessionOrSubscriptionId, customerAuth.id]
    );
  }

  if (subscriptionResult.rows.length === 0) {
    notFound();
  }

  const subscription = subscriptionResult.rows[0];
  const items = subscription.items || [];

  // Calculate interval days from period dates (default 30)
  const periodStart = new Date(subscription.current_period_start);
  const periodEnd = new Date(subscription.current_period_end);
  const intervalDays = Math.round((periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="bg-[#000000] min-h-screen font-alan pt-48 pb-24 md:pt-56 md:pb-32 relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-[#FF4A5D]/10 rounded-full blur-[200px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[#93D1FD]/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-3xl mx-auto px-6 relative z-10">
        {/* Success Card */}
        <div className="bg-[#0a0a0a] rounded-[48px] border border-white/5 p-8 md:p-14 text-center shadow-2xl">
          <div className="bg-[#FF4A5D]/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-[#FF4A5D]/20">
            <CheckCircle className="h-14 w-14 text-[#FF4A5D]" />
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white mb-4 uppercase italic bubblo-heading">
            Subscription <span className="text-[#FF4A5D]">Active!</span>
          </h1>

          <p className="text-lg md:text-xl font-bold text-white/50 italic uppercase tracking-tighter mb-10">
            Your recurring order has been set up successfully 🎉
          </p>

          {/* Subscription Details */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-[32px] p-6 md:p-8 mb-8 text-left">
            <h2 className="text-xl md:text-2xl font-black text-[#93D1FD] mb-6 uppercase italic flex items-center gap-3 tracking-tight">
              <RefreshCw className="h-6 w-6 text-[#93D1FD]" />
              Subscription Details
            </h2>

            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="bg-black p-3 rounded-xl flex-shrink-0 border border-white/5">
                  <Package className="h-5 w-5 text-[#FF4A5D]" />
                </div>
                <div>
                  <p className="font-black text-white uppercase italic text-sm tracking-wide">Products</p>
                  {items.map((item: any, idx: number) => (
                    <p key={idx} className="text-white/50 text-sm font-bold">
                      {item.product_name} (Qty: {item.quantity}) - £{item.price.toFixed(2)}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-black p-3 rounded-xl flex-shrink-0 border border-white/5">
                  <Calendar className="h-5 w-5 text-[#93D1FD]" />
                </div>
                <div>
                  <p className="font-black text-white uppercase italic text-sm tracking-wide">Delivery Frequency</p>
                  <p className="text-white/50 text-sm font-bold">Every {intervalDays} days</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-black p-3 rounded-xl flex-shrink-0 border border-white/5">
                  <RefreshCw className="h-5 w-5 text-[#93D1FD]" />
                </div>
                <div>
                  <p className="font-black text-white uppercase italic text-sm tracking-wide">Next Delivery</p>
                  <p className="text-white/50 text-sm font-bold">
                    {new Date(subscription.current_period_end).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-black p-3 rounded-xl flex-shrink-0 border border-white/5">
                  <CheckCircle className="h-5 w-5 text-[#FF4A5D]" />
                </div>
                <div>
                  <p className="font-black text-white uppercase italic text-sm tracking-wide">Status</p>
                  <p className="text-[#FF4A5D] font-black uppercase italic text-lg">{subscription.status}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-[#1a1f14] border border-[#93D1FD]/10 rounded-[24px] p-6 md:p-8 mb-10 text-left">
            <h3 className="font-black text-[#93D1FD] mb-4 uppercase italic tracking-wide text-sm">✨ Your Subscription Benefits</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] font-black">✓</span>
                <span className="text-white/60 font-bold"><strong className="text-white">15% discount</strong> on every delivery</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] font-black">✓</span>
                <span className="text-white/60 font-bold"><strong className="text-white">Automatic deliveries</strong> - never run out</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] font-black">✓</span>
                <span className="text-white/60 font-bold"><strong className="text-white">Flexible management</strong> - pause or cancel anytime</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] font-black">✓</span>
                <span className="text-white/60 font-bold"><strong className="text-white">Update delivery address</strong> from your account</span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/bubblo/account/dashboard" className="flex-1">
              <button className="w-full h-16 bg-[#FF4A5D] hover:bg-[#93D1FD] text-white hover:text-black font-black rounded-2xl text-base uppercase italic transition-all active:scale-95 shadow-[0_15px_35px_-10px_rgba(255,74,93,0.4)]">
                Manage Subscription
              </button>
            </Link>
            <Link href="/bubblo" className="flex-1">
              <button className="w-full h-16 bg-transparent border-2 border-white/10 text-white hover:border-[#93D1FD] hover:text-[#93D1FD] font-black rounded-2xl text-base uppercase italic transition-all active:scale-95">
                Continue Shopping
              </button>
            </Link>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-10 text-center">
          <p className="text-sm text-white/30 font-bold italic uppercase tracking-wider">
            A confirmation email has been sent to your inbox with all the details.
          </p>
          <p className="text-sm text-white/20 mt-3 font-bold">
            You can manage your subscription anytime from your{' '}
            <Link href="/bubblo/account/dashboard" className="text-[#93D1FD] hover:underline font-black">
              account dashboard
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
