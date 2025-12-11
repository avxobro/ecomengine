import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth/jwt';
import WholesaleLeadsClient from './WholesaleLeadsClient';

export const metadata = {
  title: 'Wholesale Leads | Admin',
  description: 'Manage wholesale enquiries',
};

export default async function WholesaleLeadsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin-token')?.value;

  if (!token) {
    redirect('/management/login');
  }

  try {
    verifyToken(token);
  } catch (error) {
    redirect('/management/login');
  }

  return (
    <div className="p-8">
      <WholesaleLeadsClient />
    </div>
  );
}








