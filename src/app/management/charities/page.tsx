import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth/jwt';
import CharitiesClient from './CharitiesClient';

export const metadata = {
  title: 'Charity Donations | Admin',
  description: 'Manage charity partnerships and donation settings',
};

export default async function CharitiesPage() {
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Charity Donations</h1>
        <p className="text-gray-600 mt-2">Manage charity partnerships and donation percentages</p>
      </div>

      <CharitiesClient />
    </div>
  );
}