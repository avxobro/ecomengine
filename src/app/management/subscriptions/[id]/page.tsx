import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import SubscriptionDetailView from '@/components/admin/SubscriptionDetailView';

export default async function SubscriptionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  const { id } = await params;

  // Fetch subscription details
  const subscriptionResult = await pool.query(`
    SELECT 
      s.*,
      c.name as customer_name,
      c.email as customer_email,
      c.phone as customer_phone,
      p.name as product_name,
      p.description as product_description,
      st.name as store_name,
      st.slug as store_slug,
      sp.interval_days,
      sp.pack_size,
      sp.price as plan_price
    FROM subscriptions s
    LEFT JOIN customers c ON s.customer_id = c.id
    LEFT JOIN subscription_plans sp ON s.subscription_plan_id = sp.id
    LEFT JOIN products p ON sp.product_id = p.id
    LEFT JOIN stores st ON s.store_id = st.id
    WHERE s.id = $1
    GROUP BY s.id, c.name, c.email, c.phone, p.name, p.description, st.name, st.slug, sp.interval_days, sp.pack_size, sp.price
  `, [id]);

  if (subscriptionResult.rows.length === 0) {
    redirect('/management/subscriptions');
  }

  const subscription = subscriptionResult.rows[0];

  // Fetch subscription orders
  const ordersResult = await pool.query(`
    SELECT 
      o.*,
      so.delivery_date
    FROM subscription_orders so
    JOIN orders o ON so.order_id = o.id
    WHERE so.subscription_id = $1
    ORDER BY o.created_at DESC
  `, [id]);

  // Fetch subscription history
  const historyResult = await pool.query(`
    SELECT *
    FROM subscription_history
    WHERE subscription_id = $1
    ORDER BY created_at DESC
    LIMIT 50
  `, [id]);

  return (
    <div className="p-8">
      <SubscriptionDetailView
        subscription={subscription}
        orders={ordersResult.rows}
        history={historyResult.rows}
      />
    </div>
  );
}
