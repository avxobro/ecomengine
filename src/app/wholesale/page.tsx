import { redirect } from 'next/navigation';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';

export default async function WholesalePage() {
  // Check if already logged in as wholesale customer
  const token = await getCustomerCookie();

  if (token) {
    const payload = await verifyToken(token);
    if (payload) {
      const result = await pool.query(
        'SELECT is_wholesale FROM customers WHERE id = $1',
        [payload.id]
      );
      if (result.rows.length > 0 && result.rows[0].is_wholesale) {
        redirect('/wholesale/dashboard');
      }
    }
  }

  redirect('/wholesale/login');
}
