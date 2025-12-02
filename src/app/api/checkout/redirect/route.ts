import { NextRequest, NextResponse } from 'next/server';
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
    // Import stripe here to avoid issues if env vars not set
    const { stripe } = await import('@/lib/stripe');
    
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
    
    // Determine redirect URL
    const railwayDomain = process.env.RAILWAY_PUBLIC_DOMAIN || 'ecomengine-production.up.railway.app';
    let redirectUrl: string;
    
    if (type === 'success') {
      // Redirect to order confirmation
      if (originalDomain) {
        // Use original custom domain (middleware will handle routing)
        redirectUrl = `https://${originalDomain}/order-confirmation?session_id=${sessionId}`;
      } else {
        // Fallback to Railway domain with store slug
        redirectUrl = `https://${railwayDomain}/${store.slug}/order-confirmation?session_id=${sessionId}`;
      }
    } else {
      // Cancel - redirect back to checkout
      if (originalDomain) {
        redirectUrl = `https://${originalDomain}/checkout`;
      } else {
        redirectUrl = `https://${railwayDomain}/${store.slug}/checkout`;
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

