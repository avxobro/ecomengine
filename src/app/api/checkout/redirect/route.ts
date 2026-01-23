import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import pool from '@/lib/db';

/**
 * Redirect handler for Stripe callbacks
 * 
 * Stripe redirects to Railway domain, then we redirect to the correct custom domain
 * based on the store slug stored in session metadata
 * 
 * Usage:
 * - Success: /api/checkout/redirect?session_id=xxx&type=success
 * - Cancel: /api/checkout/redirect?session_id=xxx&type=cancel
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get('session_id');
  const type = searchParams.get('type'); // 'success' or 'cancel'

  if (!sessionId || !type) {
    return NextResponse.json(
      { error: 'Missing session_id or type parameter' },
      { status: 400 }
    );
  }

  try {
    // Retrieve the Stripe checkout session to get store info
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (!session.metadata?.store_id) {
      return NextResponse.json(
        { error: 'Store information not found in session' },
        { status: 400 }
      );
    }

    const storeId = session.metadata.store_id;
    const originalDomain = session.metadata.original_domain;

    // Fetch store details
    const storeResult = await pool.query(
      'SELECT slug, domain FROM stores WHERE id = $1 AND is_active = true',
      [storeId]
    );

    if (storeResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      );
    }

    const store = storeResult.rows[0];
    
    // Determine the correct domain for this store
    let targetDomain: string;
    
    // First, try to use the original domain if it was a custom domain request
    if (originalDomain) {
      targetDomain = originalDomain;
    } else {
      // Use brand-specific domain from environment variables
      if (store.slug === 'bubblo' && process.env.BUBBLO_DOMAIN) {
        targetDomain = process.env.BUBBLO_DOMAIN;
      } else if (store.slug === 'fonzo' && process.env.FONZO_DOMAIN) {
        targetDomain = process.env.FONZO_DOMAIN;
      } else {
        // Fallback to base URL with store slug path
        targetDomain = process.env.NEXT_PUBLIC_BASE_URL?.replace(/^https?:\/\//, '') || 'localhost:3000';
      }
    }
    
    // Determine redirect URL
    let redirectUrl: string;
    
    if (type === 'success') {
      // Redirect to order confirmation
      // If using custom domain, path is clean (middleware handles it)
      // If using shared domain, include store slug
      const isCustomDomain = originalDomain || 
        (store.slug === 'bubblo' && process.env.BUBBLO_DOMAIN) ||
        (store.slug === 'fonzo' && process.env.FONZO_DOMAIN);
      
      if (isCustomDomain) {
        redirectUrl = `https://${targetDomain}/${store.slug}/order-confirmation?session_id=${sessionId}`;
      } else {
        redirectUrl = `https://${targetDomain}/${store.slug}/order-confirmation?session_id=${sessionId}`;
      }
    } else {
      // Cancel - redirect back to checkout
      const isCustomDomain = originalDomain || 
        (store.slug === 'bubblo' && process.env.BUBBLO_DOMAIN) ||
        (store.slug === 'fonzo' && process.env.FONZO_DOMAIN);
      
      if (isCustomDomain) {
        redirectUrl = `https://${targetDomain}/${store.slug}/checkout`;
      } else {
        redirectUrl = `https://${targetDomain}/${store.slug}/checkout`;
      }
    }

    return NextResponse.redirect(redirectUrl);

  } catch (error: any) {
    console.error('Redirect error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process redirect' },
      { status: 500 }
    );
  }
}

