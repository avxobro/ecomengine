import { notFound, redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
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
    <div className="bg-[#8BD2FC] min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Success Card */}
        <div className="bg-white rounded-3xl border-4 border-[#0F140A] p-8 md:p-12 text-center shadow-2xl">
          <div className="bg-green-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-16 w-16 text-green-600" />
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-[#0F140A] mb-4 uppercase font-zalando">
            Subscription Active!
          </h1>

          <p className="text-xl font-bold text-gray-700 mb-8">
            Your recurring order has been set up successfully 🎉
          </p>

          {/* Subscription Details */}
          <div className="bg-[#FFEE3E] border-4 border-[#0F140A] rounded-2xl p-6 mb-8 text-left">
            <h2 className="text-2xl font-black text-[#0F140A] mb-4 uppercase flex items-center gap-2">
              <RefreshCw className="h-6 w-6" />
              Subscription Details
            </h2>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Package className="h-5 w-5 text-[#0F140A] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-[#0F140A]">Products</p>
                  {items.map((item: any, idx: number) => (
                    <p key={idx} className="text-gray-700">
                      {item.product_name} (Qty: {item.quantity}) - £{item.price.toFixed(2)}
                    </p>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-[#0F140A] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-[#0F140A]">Delivery Frequency</p>
                  <p className="text-gray-700">Every {intervalDays} days</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <RefreshCw className="h-5 w-5 text-[#0F140A] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-[#0F140A]">Next Delivery</p>
                  <p className="text-gray-700">
                    {new Date(subscription.current_period_end).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-[#0F140A] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-[#0F140A]">Status</p>
                  <p className="text-green-600 font-bold uppercase">{subscription.status}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-8 text-left">
            <h3 className="font-black text-blue-900 mb-3 uppercase">✨ Your Subscription Benefits</h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span><strong>15% discount</strong> on every delivery</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span><strong>Automatic deliveries</strong> - never run out</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span><strong>Flexible management</strong> - pause or cancel anytime</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">✓</span>
                <span><strong>Update delivery address</strong> from your account</span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href="/bubblo/account/dashboard" className="flex-1">
              <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black py-6 text-lg">
                Manage Subscription
              </Button>
            </Link>
            <Link href="/bubblo" className="flex-1">
              <Button variant="outline" className="w-full border-2 border-[#0F140A] text-[#0F140A] hover:bg-[#0F140A] hover:text-white font-black py-6 text-lg">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-700 font-medium">
            A confirmation email has been sent to your inbox with all the details.
          </p>
          <p className="text-sm text-gray-600 mt-2">
            You can manage your subscription anytime from your{' '}
            <Link href="/bubblo/account/dashboard" className="text-[#FF4A5D] hover:underline font-bold">
              account dashboard
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
