import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import BlogsClient from './BlogsClient';

export default async function BlogsPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch blog articles with store info
  const blogsResult = await pool.query(`
    SELECT 
      b.*,
      s.name as store_name
    FROM blog_articles b
    LEFT JOIN stores s ON b.store_id = s.id
    ORDER BY b.created_at DESC
  `);

  // Fetch stores for dropdown
  const storesResult = await pool.query('SELECT id, name FROM stores ORDER BY name');

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Blog Articles</h1>
        <p className="text-gray-600 mt-2">Manage blog posts for your storefronts</p>
      </div>

      <BlogsClient
        initialBlogs={blogsResult.rows}
        stores={storesResult.rows}
      />
    </div>
  );
}







