import { NextRequest, NextResponse } from 'next/server';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { pauseStripeSubscription } from '@/lib/stripe-subscriptions';
import pool from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = await verifyToken(token);
    
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get subscription
    const subscriptionResult = await pool.query(
      'SELECT stripe_subscription_id FROM subscriptions WHERE id = $1',
      [id]
    );

    if (subscriptionResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    const stripeSubscriptionId = subscriptionResult.rows[0].stripe_subscription_id;

    // Pause subscription in Stripe
    await pauseStripeSubscription(stripeSubscriptionId);

    return NextResponse.json({
      success: true,
      message: 'Subscription paused successfully',
    });
  } catch (error: any) {
    console.error('Pause subscription error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to pause subscription' },
      { status: 500 }
    );
  }
}
