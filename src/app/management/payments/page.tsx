import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import PaymentsClient from './PaymentsClient';

export default async function PaymentsPage() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch payments with order and customer info
  const paymentsResult = await pool.query(`
    SELECT 
      p.*,
      o.order_number,
      o.customer_id,
      c.name as customer_name,
      c.email as customer_email,
      s.name as store_name
    FROM payments p
    LEFT JOIN orders o ON p.order_id = o.id
    LEFT JOIN customers c ON o.customer_id = c.id
    LEFT JOIN stores s ON o.store_id = s.id
    ORDER BY p.created_at DESC
  `);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Payments</h1>
        <p className="text-gray-600 mt-2">Track payments and Stripe transactions</p>
      </div>

      <PaymentsClient initialPayments={paymentsResult.rows} />
    </div>
  );
}

