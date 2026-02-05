import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import SubscriptionsClient from './SubscriptionsClient';
import pool from '@/lib/db';

export default async function SubscriptionsPage() {
  const token = await getAdminCookie();

  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);

  if (!admin) {
    redirect('/management/login');
  }

  // Fetch subscriptions with customer, product, and store info
  const subscriptionsResult = await pool.query(`
    SELECT 
      s.*,
      c.name as customer_name,
      c.email as customer_email,
      COALESCE(p.name, MAX(p_item.name), 'Unknown Product') as product_name,
      st.name as store_name,
      st.slug as store_slug,
      COALESCE(s.interval_days, sp.interval_days, 30) as interval_days,
      COALESCE(s.pack_size, sp.pack_size, 12) as pack_size,
      COALESCE(s.price, sp.price) as plan_price,
      (
        SELECT COUNT(*) 
        FROM subscription_orders so 
        WHERE so.subscription_id = s.id
      ) as total_deliveries
    FROM subscriptions s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN subscription_plans sp ON s.subscription_plan_id = sp.id
    LEFT JOIN products p ON sp.product_id = p.id
    LEFT JOIN stores st ON s.store_id = st.id
    LEFT JOIN subscription_items si ON s.id = si.subscription_id
    LEFT JOIN products p_item ON si.product_id = p_item.id
    GROUP BY s.id, c.name, c.email, p.name, st.name, st.slug, sp.interval_days, sp.pack_size, sp.price
    ORDER BY s.created_at DESC
  `);

  // Calculate stats
  const activeSubscriptions = subscriptionsResult.rows.filter(s => s.status === 'active');
  const monthlyRecurringRevenue = activeSubscriptions.reduce((sum, s) => {
    const price = parseFloat(s.price.toString());
    const intervalDays = s.interval_days || 30;
    const monthlyPrice = (price / intervalDays) * 30;
    return sum + monthlyPrice;
  }, 0);

  const stats = {
    total: subscriptionsResult.rows.length,
    active: activeSubscriptions.length,
    paused: subscriptionsResult.rows.filter(s => s.status === 'paused').length,
    cancelled: subscriptionsResult.rows.filter(s => s.status === 'cancelled').length,
    mrr: monthlyRecurringRevenue,
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Subscriptions</h1>
        <p className="text-gray-600 mt-2">Manage customer subscriptions and recurring orders</p>
      </div>

      <SubscriptionsClient
        initialSubscriptions={subscriptionsResult.rows}
        stats={stats}
      />
    </div>
  );
}
