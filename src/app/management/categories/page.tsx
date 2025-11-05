import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import CategoriesClient from './CategoriesClient';

export default async function CategoriesPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch categories with store names
  const categoriesResult = await pool.query(`
    SELECT 
      c.*,
      s.name as store_name,
      parent.name as parent_name
    FROM categories c
    LEFT JOIN stores s ON c.store_id = s.id
    LEFT JOIN categories parent ON c.parent_id = parent.id
    ORDER BY c.created_at DESC
  `);

  // Fetch stores for dropdown
  const storesResult = await pool.query('SELECT id, name FROM stores ORDER BY name');

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <p className="text-gray-600 mt-2">Manage product categories by store</p>
      </div>

      <CategoriesClient
        initialCategories={categoriesResult.rows}
        stores={storesResult.rows}
      />
    </div>
  );
}

