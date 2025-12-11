import { redirect } from 'next/navigation';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';
import VATManagementClient from './VATManagementClient';

export const metadata = {
  title: 'VAT Management | Admin Dashboard',
  description: 'Manage VAT rates and settings for all stores',
};

export default async function VATManagementPage() {
  // Check admin authentication
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch all stores with VAT information
  const storesResult = await pool.query(`
    SELECT 
      id,
      name,
      slug,
      vat_rate,
      vat_number,
      vat_registered,
      created_at,
      updated_at
    FROM stores 
    ORDER BY name
  `);

  // Fetch VAT rate history
  const historyResult = await pool.query(`
    SELECT 
      vrh.*,
      s.name as store_name,
      s.slug as store_slug
    FROM vat_rate_history vrh
    JOIN stores s ON s.id = vrh.store_id
    ORDER BY vrh.effective_date DESC
    LIMIT 50
  `);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">VAT Management</h1>
        <p className="text-gray-600 mt-2">
          Configure VAT rates and registration details for all stores
        </p>
      </div>

      <VATManagementClient 
        stores={storesResult.rows}
        history={historyResult.rows}
        adminEmail={admin.email}
      />
    </div>
  );
}