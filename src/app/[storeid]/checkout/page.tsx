import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import CheckoutForm from './CheckoutForm';

interface CheckoutPageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: CheckoutPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Checkout | ${storeName}`,
    description: `Complete your purchase at ${storeName}`,
  };
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { storeid } = await params;

  // Verify store exists
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Verify customer is logged in
  const token = await getCustomerCookie();
  
  if (!token) {
    redirect(`/${storeid}/account/login`);
  }

  const customerAuth = await verifyToken(token);
  
  if (!customerAuth) {
    redirect(`/${storeid}/account/login`);
  }

  const customerResult = await pool.query(
    'SELECT id, email, name, phone, default_shipping_address, default_billing_address FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = customerResult.rows[0];

  if (!customer) {
    redirect(`/${storeid}/account/login`);
  }

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
        
        <CheckoutForm 
          store={store}
          customer={customer}
        />
      </div>
    </div>
  );
}

