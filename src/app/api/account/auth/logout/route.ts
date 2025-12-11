import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const shouldLogout = searchParams.get('logout') === 'true';

  // Always logout if this endpoint is hit, regardless of query param
  const response = NextResponse.redirect(new URL('/bubblo', request.url));
  
  // Clear all possible auth cookies
  response.cookies.delete('customer-token');
  response.cookies.delete('admin-token');
  
  // Set cookies with explicit options to ensure they're cleared
  response.cookies.set('customer-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  
  return response;
}

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  
  // Clear all possible auth cookies
  response.cookies.delete('customer-token');
  response.cookies.delete('admin-token');
  
  // Set cookies with explicit options to ensure they're cleared
  response.cookies.set('customer-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  
  return response;
}
