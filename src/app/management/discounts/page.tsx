import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import { Discount } from '@/lib/types';
import DiscountsClient from './DiscountsClient';

export default async function DiscountsPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch discounts with store info
  const discountsResult = await pool.query(`
    SELECT 
      d.*,
      s.name as store_name
    FROM discounts d
    LEFT JOIN stores s ON d.store_id = s.id
    ORDER BY d.created_at DESC
  `);

  // Fetch stores for dropdown
  const storesResult = await pool.query('SELECT id, name FROM stores ORDER BY name');

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Discounts</h1>
        <p className="text-gray-600 mt-2">Manage discount codes and promotions</p>
      </div>

      <DiscountsClient 
        initialDiscounts={discountsResult.rows}
        stores={storesResult.rows}
      />
    </div>
  );
}

