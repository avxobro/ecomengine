import { NextRequest, NextResponse } from 'next/server';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { updateStripeSubscription } from '@/lib/stripe-subscriptions';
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
    const { quantity, priceId } = await request.json();

    if (quantity === undefined && !priceId) {
      return NextResponse.json(
        { error: 'Must provide quantity or priceId to update' },
        { status: 400 }
      );
    }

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

    // Update subscription in Stripe
    await updateStripeSubscription(stripeSubscriptionId, {
      quantity,
      priceId,
    });

    return NextResponse.json({
      success: true,
      message: 'Subscription updated successfully',
    });
  } catch (error: any) {
    console.error('Update subscription error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update subscription' },
      { status: 500 }
    );
  }
}

