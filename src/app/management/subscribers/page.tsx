import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth/jwt';
import SubscribersClient from './SubscribersClient';

export const metadata = {
  title: 'Newsletter Subscribers | Admin',
  description: 'Manage newsletter subscribers',
};

export default async function SubscribersPage() {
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

  return <SubscribersClient />;
}








