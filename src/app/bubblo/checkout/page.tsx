import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import CheckoutForm from './CheckoutForm';
import SubscriptionCheckoutForm from './SubscriptionCheckoutForm';
import { headers } from 'next/headers';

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
    <div className="bg-[#FFFFFF]">
      {/* Hero Section */}
      <div className="bg-[#FFEE3E] py-12 text-center border-b-4 border-[#0F140A]">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-2 uppercase bubblo-heading">
            {isSubscription ? 'Subscription Checkout' : 'Checkout'}
          </h1>
          <p className="text-xl font-bold text-[#0F140A]">
            {isSubscription ? 'Set up your recurring order 🔄' : 'Complete your order 🛒'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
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

