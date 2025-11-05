import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import ProductsClient from './ProductsClient';

export default async function ProductsPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch products with relationships
  const productsResult = await pool.query(`
    SELECT 
      p.*,
      s.name as store_name,
      b.name as brand_name,
      c.name as category_name
    FROM products p
    LEFT JOIN stores s ON p.store_id = s.id
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    ORDER BY p.created_at DESC
  `);

  // Fetch stores for dropdown
  const storesResult = await pool.query('SELECT id, name FROM stores ORDER BY name');
  
  // Fetch brands for dropdown
  const brandsResult = await pool.query('SELECT id, name FROM brands ORDER BY name');

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-600 mt-2">Manage your product catalog</p>
      </div>

      <ProductsClient
        initialProducts={productsResult.rows}
        stores={storesResult.rows}
        brands={brandsResult.rows}
      />
    </div>
  );
}

