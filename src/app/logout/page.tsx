import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function LogoutPage({ searchParams }: { searchParams?: URLSearchParams }) {
  let shouldLogout = false;

  if (typeof window === 'undefined') {
    // Server-side: get query param from headers
    const url = new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000' + '/logout', 'http://localhost');
    shouldLogout = url.searchParams.get('logout') === 'true';
  } else {
    // Client-side: use window.location.search
    const params = new URLSearchParams(window.location.search);
    shouldLogout = params.get('logout') === 'true';
  }

  if (shouldLogout) {
    const cookieStore = await cookies();
    cookieStore.delete('customer-token');
    redirect('/');
    return null;
  }

  return null;
}
