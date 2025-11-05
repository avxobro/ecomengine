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

  // Fetch inventory with product and store info
  const inventoryResult = await pool.query(`
    SELECT 
      i.*,
      p.name as product_name,
      p.slug as product_slug,
      p.price,
      s.name as store_name,
      s.id as store_id
    FROM inventory i
    LEFT JOIN products p ON i.product_id = p.id
    LEFT JOIN stores s ON p.store_id = s.id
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

