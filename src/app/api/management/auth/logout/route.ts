import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/management/login', request.url));
  
  // Clear all possible auth cookies
  response.cookies.delete('admin-token');
  response.cookies.delete('customer-token');
  
  // Set cookies with explicit options to ensure they're cleared
  response.cookies.set('admin-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  
  return response;
}

export async function POST() {
  const response = NextResponse.json({ success: true });
  
  // Clear all possible auth cookies
  response.cookies.delete('admin-token');
  response.cookies.delete('customer-token');
  
  // Set cookies with explicit options to ensure they're cleared
  response.cookies.set('admin-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
  
  return response;
}

