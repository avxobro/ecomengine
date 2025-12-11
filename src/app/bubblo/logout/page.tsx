import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default async function LogoutPage() {
  // Clear cookies server-side
  const cookieStore = await cookies();
  
  // Delete auth cookies
  cookieStore.delete('customer-token');
  cookieStore.delete('admin-token');
  
  // Redirect to homepage
  redirect('/bubblo');
}