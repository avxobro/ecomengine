import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth/jwt';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get hostname from multiple sources (Railway may pass it differently)
  const hostname = request.nextUrl.hostname || request.headers.get('host') || '';

  // Rewrite root domain to /bubblo for drinkbubblo.com (keeps URL as drinkbubblo.com)
  if (pathname === '/' && (hostname.includes('drinkbubblo.com'))) {
    return NextResponse.rewrite(new URL('/bubblo', request.url));
  }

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

  // Customer routes protection (store-specific only: /{storeid}/account/*)
  const accountDashboardMatch = pathname.match(/^\/([^/]+)\/account\/dashboard$/);
  const accountLoginMatch = pathname.match(/^\/([^/]+)\/account\/login$/);
  const accountRegisterMatch = pathname.match(/^\/([^/]+)\/account\/register$/);

  // Protect dashboard routes
  if (accountDashboardMatch) {
    const storeid = accountDashboardMatch[1];
    const customerToken = request.cookies.get('customer-token')?.value;
    
    if (!customerToken || !(await verifyToken(customerToken))) {
      return NextResponse.redirect(new URL(`/${storeid}/account/login`, request.url));
    }
  }

  // Redirect to dashboard if already logged in
  if (pathname === '/management/login') {
    const adminToken = request.cookies.get('admin-token')?.value;
    if (adminToken && (await verifyToken(adminToken))) {
      return NextResponse.redirect(new URL('/management/dashboard', request.url));
    }
  }

  // Redirect logged-in customers away from login/register
  if (accountLoginMatch || accountRegisterMatch) {
    const storeid = (accountLoginMatch || accountRegisterMatch)![1];
    const customerToken = request.cookies.get('customer-token')?.value;
    if (customerToken && (await verifyToken(customerToken))) {
      return NextResponse.redirect(new URL(`/${storeid}/account/dashboard`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match root path explicitly
     */
    '/',
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images (public images)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images).*)',
  ],
};

