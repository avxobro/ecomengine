import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import StoresClient from './StoresClient';

export default async function StoresPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  const result = await pool.query(
    'SELECT * FROM stores ORDER BY created_at DESC'
  );

  const stores: Store[] = result.rows;

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Stores</h1>
          <p className="text-gray-600 mt-2">Manage your storefronts</p>
        </div>
      </div>

      <StoresClient initialStores={stores} />
    </div>
  );
}

