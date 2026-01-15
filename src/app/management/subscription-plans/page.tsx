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

  // Fetch stores and products for form (including variant prices)
  const storesResult = await pool.query('SELECT id, name, slug FROM stores WHERE is_active = true ORDER BY name');
  const productsResult = await pool.query(`
    SELECT 
      p.id, 
      p.name, 
      p.slug, 
      p.store_id, 
      p.price,
      COALESCE(
        json_agg(
          json_build_object(
            'id', pv.id,
            'price', pv.price,
            'pack_size', (
              SELECT CAST(REGEXP_REPLACE(vov.value, '[^0-9]', '', 'g') AS INTEGER)
              FROM product_variant_options pvo 
              JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
              JOIN variant_options vo ON vo.id = vov.variant_option_id
              WHERE pvo.product_variant_id = pv.id AND vo.name = 'pack_size'
              LIMIT 1
            )
          )
        ) FILTER (WHERE pv.id IS NOT NULL), '[]'
      ) as variants
    FROM products p
    LEFT JOIN product_variants pv ON pv.product_id = p.id AND pv.is_active = true
    WHERE p.is_subscription_eligible = true 
    GROUP BY p.id
    ORDER BY p.name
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



