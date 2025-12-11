import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const store = searchParams.get('store') || 'bubblo';
  const returnTo = searchParams.get('returnTo') || `/${store}/account/dashboard`;

  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return NextResponse.json({ error: 'GOOGLE_CLIENT_ID not configured' }, { status: 500 });
  }

  // Dynamically construct redirect URI based on current domain
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = request.headers.get('host');
  const protocol = request.headers.get('x-forwarded-proto') || 'https';
  const currentHost = forwardedHost || host || 'www.drinkbubblo.com';
  const redirectUri = `${protocol}://${currentHost}/api/account/auth/google/callback`;

  const originalHostname = currentHost.split(':')[0].toLowerCase();

  const domainToStore: Record<string, string> = {
    'drinkbubblo.com': 'bubblo',
    'www.drinkbubblo.com': 'bubblo',
    'drinkfonzo.com': 'fonzo',
    'www.drinkfonzo.com': 'fonzo',
  };

  const isCustomDomain = domainToStore[originalHostname] === store;
  const originalDomain = isCustomDomain ? originalHostname : '';

  const state = encodeURIComponent(JSON.stringify({ store, returnTo, originalDomain }));

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);

  return NextResponse.redirect(authUrl.toString());
}
