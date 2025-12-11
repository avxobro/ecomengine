import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

async function logoutAction() {
  'use server';
  
  const cookieStore = await cookies();
  
  // Clear all auth cookies
  cookieStore.set('customer-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  cookieStore.set('admin-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  redirect('/bubblo');
}

export default async function LogoutPage() {
  await logoutAction();
}