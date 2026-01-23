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

  // Get customer's orders from this store with shipping addresses and subscription info
  const ordersResult = await pool.query(
    `SELECT 
       o.id, 
       o.order_number, 
       o.total_amount, 
       o.status, 
       o.created_at, 
       o.shipping_address,
       so.subscription_id,
       CASE WHEN so.subscription_id IS NOT NULL THEN true ELSE false END as is_subscription_order
     FROM orders o
     LEFT JOIN subscription_orders so ON o.id = so.order_id
     WHERE o.customer_id = $1 AND o.store_id = $2 
     ORDER BY o.created_at DESC 
     LIMIT 20`,
    [customer.id, store.id]
  );

  const orders = ordersResult.rows;

  // Get customer's subscriptions with items (dynamic pricing, no plans)
  const subscriptionsResult = await pool.query(
    `SELECT 
       s.id,
       s.status,
       s.quantity,
       s.current_period_start,
       s.current_period_end,
       s.cancel_at_period_end,
       s.cancelled_at,
       s.created_at,
       s.price,
       json_agg(
         json_build_object(
           'product_name', p.name,
           'product_slug', p.slug,
           'quantity', si.quantity,
           'price', si.price_at_subscription
         )
       ) as items
     FROM subscriptions s
     LEFT JOIN subscription_items si ON s.id = si.subscription_id
     LEFT JOIN products p ON si.product_id = p.id
     WHERE s.customer_id = $1 AND s.store_id = $2
     GROUP BY s.id
     ORDER BY s.created_at DESC`,
    [customer.id, store.id]
  );

  const subscriptions = subscriptionsResult.rows.map((sub: any) => {
    // Calculate interval days from period dates
    const periodStart = new Date(sub.current_period_start);
    const periodEnd = new Date(sub.current_period_end);
    const intervalDays = Math.round((periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24));
    
    // Get first item for display
    const firstItem = sub.items && sub.items.length > 0 ? sub.items[0] : null;
    
    return {
      ...sub,
      plan_name: firstItem ? firstItem.product_name : 'Subscription',
      pack_size: 1, // Not used in dynamic system
      interval_days: intervalDays,
      product_name: firstItem ? firstItem.product_name : 'Unknown',
      product_slug: firstItem ? firstItem.product_slug : '',
    };
  });

  const DashboardClient = (await import('./DashboardClient')).default;

  return (
    <DashboardClient 
      customer={customer}
      orders={orders}
      subscriptions={subscriptions}
      storeSlug="bubblo"
      storeName={store.name}
    />
  );
}

