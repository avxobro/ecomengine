import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import SubscriptionPlansClient from './SubscriptionPlansClient';

export default async function SubscriptionPlansPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch subscription plans
  const plansResult = await pool.query(`
    SELECT 
      sp.*,
      p.name as product_name,
      p.slug as product_slug,
      s.name as store_name,
      s.slug as store_slug
    FROM subscription_plans sp
    LEFT JOIN products p ON sp.product_id = p.id
    LEFT JOIN stores s ON sp.store_id = s.id
    ORDER BY s.name, p.name, sp.pack_size, sp.interval_days
  `);

  // Fetch stores and products for form
  const storesResult = await pool.query('SELECT id, name, slug FROM stores WHERE is_active = true ORDER BY name');
  const productsResult = await pool.query(`
    SELECT id, name, slug, store_id 
    FROM products 
    WHERE is_subscription_eligible = true 
    ORDER BY name
  `);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Subscription Plans</h1>
        <p className="text-gray-600 mt-2">Manage subscription plans for multi-pack deliveries</p>
      </div>

      <SubscriptionPlansClient 
        initialPlans={plansResult.rows}
        stores={storesResult.rows}
        products={productsResult.rows}
      />
    </div>
  );
}



