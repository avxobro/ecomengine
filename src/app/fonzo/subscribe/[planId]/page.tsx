import { notFound, redirect } from 'next/navigation';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import SubscriptionCheckoutForm from './SubscriptionCheckoutForm';
import { Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface SubscriptionCheckoutPageProps {
  params: Promise<{ planId: string }>;
}

export default async function SubscriptionCheckoutPage({ params }: SubscriptionCheckoutPageProps) {
  const { planId } = await params;

  // Verify customer is logged in
  const token = await getCustomerCookie();

  if (!token) {
    redirect('/fonzo/account/login');
  }

  const customerAuth = await verifyToken(token);

  if (!customerAuth) {
    redirect('/fonzo/account/login');
  }

  // Fetch subscription plan
  const planResult = await pool.query(
    `SELECT sp.*, p.name as product_name, p.slug as product_slug,
            s.id as store_id, s.name as store_name, s.slug as store_slug
     FROM subscription_plans sp
     JOIN products p ON sp.product_id = p.id
     JOIN stores s ON sp.store_id = s.id
     WHERE sp.id = $1 AND sp.is_active = true`,
    [planId]
  );

  if (planResult.rows.length === 0) {
    notFound();
  }

  const plan = planResult.rows[0];

  // Verify it's for Fonzo store
  if (plan.store_slug !== 'fonzo') {
    notFound();
  }

  // Fetch customer details
  const customerResult = await pool.query(
    'SELECT id, email, name, phone, default_shipping_address, default_billing_address FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = customerResult.rows[0];

  if (!customer) {
    redirect('/fonzo/account/login');
  }

  return (
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#F0F2F5]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#0066CC]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#FFD000]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <Link href="/fonzo" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#0066CC] transition-colors mb-12 fonzo-font uppercase tracking-widest text-xs">
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="h-6 w-6 text-[#FFD000] animate-pulse" />
            <span className="text-[#0066CC] fonzo-font uppercase tracking-[0.4em] text-sm block">Subscribe and Save</span>
            <Sparkles className="h-6 w-6 text-[#FFD000] animate-pulse" />
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl text-[#1a1a2e] mb-8 leading-none fonzo-heading uppercase">
            Subscribe <span className="text-[#0066CC]">& Save</span>
          </h1>
          <p className="text-gray-500 text-xl fonzo-font tracking-widest uppercase max-w-2xl mx-auto">
            Get your favourites delivered on autopilot.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 pb-40">
        <SubscriptionCheckoutForm
          plan={plan}
          customer={customer}
        />
      </div>
    </div>
  );
}
