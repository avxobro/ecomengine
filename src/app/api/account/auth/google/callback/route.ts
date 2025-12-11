import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { generateToken } from '@/lib/auth/jwt';
import { setCustomerCookie } from '@/lib/auth/cookies';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const rawState = searchParams.get('state');

    if (!code) {
      return NextResponse.json({ error: 'Missing authorization code' }, { status: 400 });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return NextResponse.json({ error: 'Google OAuth not configured' }, { status: 500 });
    }

    // Dynamically construct redirect URI based on current domain (same as in start route)
    const forwardedHost = request.headers.get('x-forwarded-host');
    const host = request.headers.get('host');
    const protocol = request.headers.get('x-forwarded-proto') || 'https';
    const currentHost = forwardedHost || host || 'www.drinkbubblo.com';
    const redirectUri = `${protocol}://${currentHost}/api/account/auth/google/callback`;

    let state: { store: string; returnTo: string; originalDomain?: string } = { store: 'bubblo', returnTo: '/bubblo/account/dashboard' };
    if (rawState) {
      try {
        state = JSON.parse(decodeURIComponent(rawState));
      } catch {}
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      return NextResponse.json({ error: `Token exchange failed: ${errText}` }, { status: 400 });
    }

    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token as string;

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userRes.ok) {
      const errText = await userRes.text();
      return NextResponse.json({ error: `Failed to fetch user info: ${errText}` }, { status: 400 });
    }

    const user = await userRes.json();
    const email = user.email as string;
    const name = (user.name as string) || '';

    if (!email) {
      return NextResponse.json({ error: 'Email not available from Google' }, { status: 400 });
    }

    const result = await pool.query(
      `INSERT INTO customers (email, name, password_hash)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name
       RETURNING id, email, name`,
      [email, name, 'oauth']
    );

    const customer = result.rows[0];

    const token = await generateToken({ id: customer.id, email: customer.email, type: 'customer' });
    
    // Use the current host for redirect (same domain the user came from)
    const domain = state.originalDomain || currentHost;
    const redirectUrl = `${protocol}://${domain}${state.returnTo.startsWith('/') ? state.returnTo : `/${state.returnTo}`}`;

    const redirectResponse = NextResponse.redirect(redirectUrl);
    redirectResponse.cookies.set('customer-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });
    return redirectResponse;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'OAuth callback failed' }, { status: 500 });
  }
}
