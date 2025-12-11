import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Get the host from the request headers
  const host = request.headers.get('host') || 'www.drinkbubblo.com';
  const protocol = request.headers.get('x-forwarded-proto') || 'https';
  
  // Determine which store based on domain
  const hostname = host.toLowerCase();
  let storeSlug = 'bubblo'; // default
  
  if (hostname.includes('fonzo') || hostname.includes('drinkfonzo')) {
    storeSlug = 'fonzo';
  } else if (hostname.includes('bubblo') || hostname.includes('drinkbubblo')) {
    storeSlug = 'bubblo';
  }
  
  const redirectUrl = `${protocol}://${host}/${storeSlug}`;

  // Always logout if this endpoint is hit, regardless of query param
  const response = NextResponse.redirect(redirectUrl);
  
  // Clear all possible auth cookies with multiple approaches
  response.cookies.delete('customer-token');
  response.cookies.delete('admin-token');
  
  // Determine the correct domain for cookie clearing
  const hostname = host.toLowerCase();
  let cookieDomain = '.drinkbubblo.com'; // default
  
  if (hostname.includes('fonzo') || hostname.includes('drinkfonzo')) {
    cookieDomain = '.drinkfonzo.com';
  }
  
  // Set cookies with explicit options to ensure they're cleared across all domains
  response.cookies.set('customer-token', '', {
    expires: new Date(0),
    path: '/',
    domain: cookieDomain,
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  response.cookies.set('admin-token', '', {
    expires: new Date(0),
    path: '/',
    domain: cookieDomain,
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  // Also clear without domain (for localhost/development)
  response.cookies.set('customer-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  response.cookies.set('admin-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  return response;
}

export async function POST(request: NextRequest) {
  const response = NextResponse.json({ success: true });
  
  // Get the host from the request headers
  const host = request.headers.get('host') || 'www.drinkbubblo.com';
  const hostname = host.toLowerCase();
  
  // Clear all possible auth cookies with multiple approaches
  response.cookies.delete('customer-token');
  response.cookies.delete('admin-token');
  
  // Clear for both domains to be safe
  const domains = ['.drinkbubblo.com', '.drinkfonzo.com'];
  
  domains.forEach(domain => {
    response.cookies.set('customer-token', '', {
      expires: new Date(0),
      path: '/',
      domain: domain,
      httpOnly: true,
      secure: true,
      sameSite: 'lax'
    });
    
    response.cookies.set('admin-token', '', {
      expires: new Date(0),
      path: '/',
      domain: domain,
      httpOnly: true,
      secure: true,
      sameSite: 'lax'
    });
  });
  
  // Also clear without domain (for localhost/development)
  response.cookies.set('customer-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  response.cookies.set('admin-token', '', {
    expires: new Date(0),
    path: '/',
    httpOnly: true,
    secure: true,
    sameSite: 'lax'
  });
  
  return response;
}
