import { ReactNode } from 'react';
import WholesaleSidebar from '@/components/wholesale/WholesaleSidebar';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';

export default async function WholesaleDashboardLayout({ children }: { children: ReactNode }) {
  const token = await getCustomerCookie();

  if (!token) {
    redirect('/wholesale/login');
  }

  const payload = await verifyToken(token);

  if (!payload || payload.type !== 'customer') {
    redirect('/wholesale/login');
  }

  // Check if customer has wholesale access
  const result = await pool.query(
    'SELECT is_wholesale FROM customers WHERE id = $1',
    [payload.id]
  );

  if (result.rows.length === 0 || !result.rows[0].is_wholesale) {
    redirect('/wholesale/login');
  }

  return (
    <div className="flex h-screen bg-[#050505]">
      <WholesaleSidebar customerName={payload.name || 'Customer'} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
