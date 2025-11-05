import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth/jwt';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin routes protection
  if (pathname.startsWith('/management') && pathname !== '/management/login') {
    const adminToken = request.cookies.get('admin-token')?.value;
    
    if (!adminToken) {
      return NextResponse.redirect(new URL('/management/login', request.url));
    }
    
    const verified = await verifyToken(adminToken);
    
    if (!verified) {
      return NextResponse.redirect(new URL('/management/login', request.url));
    }
  }

  // Customer routes protection
  if (pathname.startsWith('/account') && !pathname.startsWith('/account/login') && !pathname.startsWith('/account/register')) {
    const customerToken = request.cookies.get('customer-token')?.value;
    
    if (!customerToken) {
      return NextResponse.redirect(new URL('/account/login', request.url));
    }
    
    const verified = await verifyToken(customerToken);
    
    if (!verified) {
      return NextResponse.redirect(new URL('/account/login', request.url));
    }
  }

  // Redirect to dashboard if already logged in
  if (pathname === '/management/login') {
    const adminToken = request.cookies.get('admin-token')?.value;
    if (adminToken) {
      const verified = await verifyToken(adminToken);
      if (verified) {
        return NextResponse.redirect(new URL('/management/dashboard', request.url));
      }
    }
  }

  if (pathname === '/account/login' || pathname === '/account/register') {
    const customerToken = request.cookies.get('customer-token')?.value;
    if (customerToken) {
      const verified = await verifyToken(customerToken);
      if (verified) {
        return NextResponse.redirect(new URL('/account/dashboard', request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/management/:path*', '/account/:path*'],
};

