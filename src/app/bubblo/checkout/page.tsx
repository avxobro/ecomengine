import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import CheckoutForm from './CheckoutForm';
import SubscriptionCheckoutForm from './SubscriptionCheckoutForm';
import { Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Checkout | ${storeName}`,
    description: `Complete your purchase at ${storeName}`,
  };
}

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const params = await searchParams;
  const isSubscription = params.type === 'subscription';

  // Verify store exists
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Verify customer is logged in
  const token = await getCustomerCookie();

  if (!token) {
    redirect('/bubblo/account/login');
  }

  const customerAuth = await verifyToken(token);

  if (!customerAuth) {
    redirect('/bubblo/account/login');
  }

  const customerResult = await pool.query(
    'SELECT id, email, name, phone, default_shipping_address, default_billing_address FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = customerResult.rows[0];

  if (!customer) {
    redirect('/bubblo/account/login');
  }

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Decorative Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Hero Section */}
      <div className="relative pt-40 md:pt-40 pb-4 overflow-hidden bg-[#000000]">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <Link href="/bubblo" className="inline-flex items-center gap-2 text-white/30 hover:text-white transition-colors font-black uppercase italic tracking-widest text-xs">
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:pb-40 relative z-10">
        {isSubscription ? (
          <SubscriptionCheckoutForm
            store={store}
            customer={customer}
          />
        ) : (
          <CheckoutForm
            store={store}
            customer={customer}
          />
        )}
      </div>
    </div>
  );
}
