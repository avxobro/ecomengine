import { NextRequest, NextResponse } from 'next/server';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { cancelStripeSubscription } from '@/lib/stripe-subscriptions';
import pool from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getCustomerCookie();

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customer = await verifyToken(token);

    if (!customer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { cancelImmediately } = await request.json().catch(() => ({}));

    // Verify subscription belongs to customer
    const subscriptionResult = await pool.query(
      'SELECT stripe_subscription_id FROM subscriptions WHERE id = $1 AND customer_id = $2',
      [id, customer.id]
    );

    if (subscriptionResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    const stripeSubscriptionId = subscriptionResult.rows[0].stripe_subscription_id;

    // Cancel subscription in Stripe
    const updatedStripeSubscription = await cancelStripeSubscription(stripeSubscriptionId, cancelImmediately === true);

    // Update local database immediately to reflect change
    if (cancelImmediately) {
      await pool.query(
        `UPDATE subscriptions 
         SET status = 'cancelled', 
             cancelled_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [id]
      );
    } else {
      await pool.query(
        `UPDATE subscriptions 
         SET cancel_at_period_end = true,
             updated_at = NOW()
         WHERE id = $1`,
        [id]
      );
    }

    return NextResponse.json({
      success: true,
      message: cancelImmediately
        ? 'Subscription cancelled immediately'
        : 'Subscription will be cancelled at the end of the billing period',
    });
  } catch (error: any) {
    console.error('Cancel subscription error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to cancel subscription' },
      { status: 500 }
    );
  }
}

