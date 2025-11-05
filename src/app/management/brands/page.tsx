import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import { Brand } from '@/lib/types';
import BrandsClient from './BrandsClient';

export default async function BrandsPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  const result = await pool.query(
    'SELECT * FROM brands ORDER BY created_at DESC'
  );

  const brands: Brand[] = result.rows;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Brands</h1>
        <p className="text-gray-600 mt-2">Manage product brands</p>
      </div>

      <BrandsClient initialBrands={brands} />
    </div>
  );
}

