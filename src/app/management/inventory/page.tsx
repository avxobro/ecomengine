import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import InventoryClient from './InventoryClient';

export default async function InventoryPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch inventory with product variant and store info
  const inventoryResult = await pool.query(`
    SELECT 
      i.*,
      p.name as product_name,
      p.slug as product_slug,
      pv.price,
      pv.sku as variant_sku,
      s.name as store_name,
      s.id as store_id,
      string_agg(vo.display_name || ': ' || vov.display_value, ', ' ORDER BY vo.display_name) as variant_options
    FROM inventory i
    LEFT JOIN product_variants pv ON i.product_variant_id = pv.id
    LEFT JOIN products p ON pv.product_id = p.id
    LEFT JOIN stores s ON p.store_id = s.id
    LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
    LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
    LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
    GROUP BY i.id, p.name, p.slug, pv.price, pv.sku, s.name, s.id
    ORDER BY i.updated_at DESC
  `);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
        <p className="text-gray-600 mt-2">Manage product stock levels</p>
      </div>

      <InventoryClient initialInventory={inventoryResult.rows} />
    </div>
  );
}

