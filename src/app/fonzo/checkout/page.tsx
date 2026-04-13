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
    ['fonzo']
  );

  const storeName = result.rows[0]?.name || 'Fonzo';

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
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Verify customer is logged in
  const token = await getCustomerCookie();

  if (!token) {
    redirect('/fonzo/account/login');
  }

  const customerAuth = await verifyToken(token);

  if (!customerAuth) {
    redirect('/fonzo/account/login');
  }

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
      <div className="relative pt-40 md:pt-40 pb-4 overflow-hidden bg-[#F0F2F5]">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <Link href="/fonzo" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#0066CC] transition-colors fonzo-font uppercase tracking-widest text-xs">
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
