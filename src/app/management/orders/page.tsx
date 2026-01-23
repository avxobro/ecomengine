import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import OrdersClient from './OrdersClient';

export default async function OrdersPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch orders with customer and store info
  const ordersResult = await pool.query(`
    SELECT 
      o.*,
      c.name as customer_name,
      c.email as customer_email,
      s.name as store_name,
      COUNT(oi.id) as item_count,
      CASE 
        WHEN so.subscription_id IS NOT NULL THEN TRUE 
        ELSE FALSE 
      END as is_subscription_order,
      so.subscription_id
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    LEFT JOIN stores s ON o.store_id = s.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN subscription_orders so ON o.id = so.order_id
    GROUP BY o.id, c.name, c.email, s.name, so.subscription_id
    ORDER BY o.created_at DESC
  `);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-600 mt-2">Manage customer orders and fulfillment</p>
      </div>

      <OrdersClient initialOrders={ordersResult.rows} />
    </div>
  );
}

