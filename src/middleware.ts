import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from './lib/auth/jwt';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get hostname from multiple sources - Railway uses x-forwarded-host
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = request.headers.get('host');
  const hostname = (forwardedHost || host || request.nextUrl.hostname || '').split(':')[0].toLowerCase();

  if (pathname.startsWith('/management') || pathname.startsWith('/bubblo')) {
    console.log(`Middleware: ${pathname} on ${hostname} (forwarded: ${forwardedHost}, host: ${host})`);
  }

  // Domain to store slug mapping
  const domainToStore: Record<string, string> = {
    'drinkbubblo.com': 'bubblo',
    'www.drinkbubblo.com': 'bubblo',
    'drinkfonzo.com': 'fonzo',
    'www.drinkfonzo.com': 'fonzo',
  };

  const storeSlug = domainToStore[hostname];
  const isCustomDomain = !!storeSlug;

  // Helper to generate redirect paths - uses clean URLs for custom domains
  const getRedirectPath = (path: string, storeid: string) => {
    if (isCustomDomain && domainToStore[hostname] === storeid) {
      // On custom domain, use clean path (e.g., /account/login)
      return path.replace(`/${storeid}`, '') || '/';
    }
    // On localhost or other domains, use full path (e.g., /bubblo/account/login)
    return path;
  };

  // If we're on a custom domain, rewrite ALL paths to include the store slug
  // e.g., drinkbubblo.com/why-bubblo -> internally routes to /bubblo/why-bubblo
  if (storeSlug && !pathname.startsWith(`/${storeSlug}`) && !pathname.startsWith('/management') && !pathname.startsWith('/api')) {
    const newPath = pathname === '/' ? `/${storeSlug}` : `/${storeSlug}${pathname}`;
    return NextResponse.rewrite(new URL(newPath, request.url));
  }

  // Admin routes protection
  if (pathname.startsWith('/management')) {
    // 1. Prevent access to management from custom domains (e.g. drinkbubblo.com/management)
    if (isCustomDomain) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // 2. Handle login page specifically
    if (pathname === '/management/login') {
      const adminToken = request.cookies.get('admin-token')?.value;
      if (adminToken && (await verifyToken(adminToken))) {
        return NextResponse.redirect(new URL('/management/dashboard', request.url));
      }
      return NextResponse.next();
    }

    // 3. Protect all other management routes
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
  const accountWishlistMatch = pathname.match(/^\/([^/]+)\/account\/wishlist$/);
  const accountLoginMatch = pathname.match(/^\/([^/]+)\/account\/login$/);
  const accountRegisterMatch = pathname.match(/^\/([^/]+)\/account\/register$/);

  // Protect dashboard routes
  if (accountDashboardMatch) {
    const storeid = accountDashboardMatch[1];
    const customerToken = request.cookies.get('customer-token')?.value;

    if (!customerToken || !(await verifyToken(customerToken))) {
      const redirectPath = getRedirectPath(`/${storeid}/account/login`, storeid);
      return NextResponse.redirect(new URL(redirectPath, request.url));
    }
  }

  // Protect wishlist routes (requires auth)
  if (accountWishlistMatch) {
    const storeid = accountWishlistMatch[1];
    const customerToken = request.cookies.get('customer-token')?.value;

    if (!customerToken || !(await verifyToken(customerToken))) {
      const redirectPath = getRedirectPath(`/${storeid}/account/login`, storeid);
      return NextResponse.redirect(new URL(redirectPath, request.url));
    }
  }



  // Redirect logged-in customers away from login/register
  if (accountLoginMatch || accountRegisterMatch) {
    const storeid = (accountLoginMatch || accountRegisterMatch)![1];
    const customerToken = request.cookies.get('customer-token')?.value;
    if (customerToken && (await verifyToken(customerToken))) {
      const redirectPath = getRedirectPath(`/${storeid}/account/dashboard`, storeid);
      return NextResponse.redirect(new URL(redirectPath, request.url));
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

