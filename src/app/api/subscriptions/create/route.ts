import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { 
  getOrCreateStripeCustomer, 
  createStripeSubscription,
  formatSubscriptionPlanName 
} from '@/lib/stripe-subscriptions';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

export async function POST(request: NextRequest) {
  try {
    const token = await getCustomerCookie();
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customer = await verifyToken(token);
    
    if (!customer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { subscription_plan_id, shipping_address, quantity = 1 } = await request.json();

    if (!subscription_plan_id || !shipping_address) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Fetch subscription plan
    const planResult = await pool.query(
      `SELECT sp.*, p.name as product_name, s.id as store_id, s.slug as store_slug
       FROM subscription_plans sp
       JOIN products p ON sp.product_id = p.id
       JOIN stores s ON sp.store_id = s.id
       WHERE sp.id = $1 AND sp.is_active = true`,
      [subscription_plan_id]
    );

    if (planResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Subscription plan not found or inactive' },
        { status: 404 }
      );
    }

    const plan = planResult.rows[0];

    // Verify customer matches authenticated user
    if (shipping_address?.customer_id && shipping_address.customer_id !== customer.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create Stripe customer
    const customerResult = await pool.query(
      'SELECT email, name FROM customers WHERE id = $1',
      [customer.id]
    );

    if (customerResult.rows.length === 0) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const customerData = customerResult.rows[0];

    const stripeCustomer = await getOrCreateStripeCustomer({
      email: customerData.email,
      name: customerData.name,
      customerId: customer.id,
      metadata: {
        store_id: plan.store_id,
        store_slug: plan.store_slug,
      },
    });

    // Check if plan has Stripe Price ID
    if (!plan.stripe_price_id) {
      return NextResponse.json(
        { error: 'Subscription plan is not configured with Stripe. Please contact support.' },
        { status: 400 }
      );
    }

    // Create Stripe subscription
    const subscription = await createStripeSubscription({
      customerId: stripeCustomer.id,
      priceId: plan.stripe_price_id,
      quantity: quantity,
      metadata: {
        store_id: plan.store_id,
        customer_id: customer.id,
        subscription_plan_id: plan.id,
        shipping_address: JSON.stringify(shipping_address),
        store_slug: plan.store_slug,
      },
      shippingAddress: shipping_address,
    });

    // Save subscription to database
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Insert subscription
      // Type assertion for Stripe API compatibility
      const stripeSubscription = subscription as any;
      
      const subscriptionResult = await client.query(
        `INSERT INTO subscriptions 
         (store_id, customer_id, subscription_plan_id, stripe_subscription_id, stripe_customer_id, 
          status, quantity, current_period_start, current_period_end, shipping_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING id`,
        [
          plan.store_id,
          customer.id,
          plan.id,
          subscription.id,
          stripeCustomer.id,
          subscription.status === 'active' ? 'active' : 'trialing',
          quantity,
          new Date(stripeSubscription.current_period_start * 1000),
          new Date(stripeSubscription.current_period_end * 1000),
          JSON.stringify(shipping_address),
        ]
      );

      const subscriptionId = subscriptionResult.rows[0].id;

      // Insert subscription item
      await client.query(
        `INSERT INTO subscription_items (subscription_id, product_id, quantity, price_at_subscription)
         VALUES ($1, $2, $3, $4)`,
        [subscriptionId, plan.product_id, plan.pack_size * quantity, plan.price]
      );

      // Insert subscription history
      await client.query(
        `INSERT INTO subscription_history (subscription_id, event_type, event_data)
         VALUES ($1, $2, $3)`,
        [
          subscriptionId,
          'created',
          JSON.stringify({
            stripe_subscription_id: subscription.id,
            status: subscription.status,
          }),
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        subscription_id: subscriptionId,
        stripe_subscription_id: subscription.id,
        status: subscription.status,
      }, { status: 201 });

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

  } catch (error: any) {
    console.error('Create subscription error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create subscription' },
      { status: 500 }
    );
  }
}



