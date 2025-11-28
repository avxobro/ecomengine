import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

export default async function CustomerDashboard() {
  // Verify store exists
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  const token = await getCustomerCookie();
  
  if (!token) {
    redirect('/bubblo/account/login');
  }

  const customerAuth = await verifyToken(token);
  
  if (!customerAuth) {
    redirect('/bubblo/account/login');
  }

  const result = await pool.query(
    'SELECT id, email, name, phone, created_at FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = result.rows[0];

  if (!customer) {
    redirect('/bubblo/account/login');
  }

  // Get customer's orders from this store with shipping addresses
  const ordersResult = await pool.query(
    `SELECT id, order_number, total_amount, status, created_at, shipping_address
     FROM orders 
     WHERE customer_id = $1 AND store_id = $2 
     ORDER BY created_at DESC 
     LIMIT 20`,
    [customer.id, store.id]
  );

  const orders = ordersResult.rows;

  const DashboardClient = (await import('./DashboardClient')).default;

  return (
    <DashboardClient 
      customer={customer}
      orders={orders}
      storeSlug="bubblo"
      storeName={store.name}
    />
  );
}

