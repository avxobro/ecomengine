import { NextRequest, NextResponse } from 'next/server';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';
import { stripe } from '@/lib/stripe';
import { getOrCreateStripeCustomer } from '@/lib/stripe-subscriptions';
import { calculateShippingCost } from '@/lib/shipping-config';

/**
 * Create subscription from cart items
 * Dynamically creates Stripe Price for the subscription amount
 */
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

    const { store_id, items, shipping_address, interval_days = 30 } = await request.json();

    if (!store_id || !items || items.length === 0 || !shipping_address) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Calculate total price (already discounted in cart)
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

    // Calculate shipping cost
    const shippingCost = calculateShippingCost(subtotal, 'standard');

    // Total price including shipping
    const totalPrice = subtotal + shippingCost;
    const amountInPence = Math.round(totalPrice * 100);

    // Get or create Stripe Product for subscriptions
    const stripeProductId = process.env.STRIPE_SUBSCRIPTION_PRODUCT_ID;

    let productId = stripeProductId;

    // If no product ID in env, create one
    if (!productId) {
      const product = await stripe.products.create({
        name: 'Recurring Subscription',
        description: `Automatic delivery every ${interval_days} days with 15% discount`,
        metadata: {
          subscription_product: 'true',
        },
      });
      productId = product.id;
      console.log('Created Stripe Product:', productId, '- Add to .env as STRIPE_SUBSCRIPTION_PRODUCT_ID');
    }

    // Create or find a price for this amount and interval
    // Search for existing price with same product and interval, then filter by amount
    const existingPrices = await stripe.prices.search({
      query: `product:'${productId}' AND active:"true" AND metadata['interval_days']:'${interval_days}'`,
      limit: 100, // Get more results to filter by amount
    });

    // Filter by exact amount since we can't search by unit_amount
    const matchingPrice = existingPrices.data.find(price => price.unit_amount === amountInPence);

    let priceId: string;

    if (matchingPrice) {
      // Reuse existing price
      priceId = matchingPrice.id;
    } else {
      // Create new price for this amount
      const price = await stripe.prices.create({
        product: productId,
        unit_amount: amountInPence,
        currency: 'gbp',
        recurring: {
          interval: 'day',
          interval_count: interval_days,
        },
        nickname: `Subscription - Every ${interval_days} days`,
        metadata: {
          interval_days: interval_days.toString(),
          amount_pence: amountInPence.toString(), // Store for easier searching
        },
      });
      priceId = price.id;
    }

    // Get customer data
    const customerResult = await pool.query(
      'SELECT email, name FROM customers WHERE id = $1',
      [customer.id]
    );

    if (customerResult.rows.length === 0) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
    }

    const customerData = customerResult.rows[0];

    // Get store info
    const storeResult = await pool.query(
      'SELECT slug FROM stores WHERE id = $1',
      [store_id]
    );

    if (storeResult.rows.length === 0) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    const storeSlug = storeResult.rows[0].slug;

    // Determine the correct domain for success/cancel URLs
    let baseDomain: string;
    let includeSlug = false;

    if (storeSlug === 'bubblo' && process.env.BUBBLO_DOMAIN) {
      baseDomain = `https://${process.env.BUBBLO_DOMAIN}`;
      includeSlug = true; // Changed to true based on user request
    } else if (storeSlug === 'fonzo' && process.env.FONZO_DOMAIN) {
      baseDomain = `https://${process.env.FONZO_DOMAIN}`;
      includeSlug = true; // Changed to true based on user request
    } else {
      baseDomain = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      includeSlug = true;
    }

    const pathPrefix = includeSlug ? `/${storeSlug}` : '';

    // Get or create Stripe customer
    const stripeCustomer = await getOrCreateStripeCustomer({
      email: customerData.email,
      name: customerData.name,
      customerId: customer.id,
      metadata: {
        store_id: store_id,
        store_slug: storeSlug,
      },
    });

    // Slim down cart items for Stripe metadata (500 char limit per value)
    const slimItems = items.map((item: any) => ({
      p: item.product_id,
      v: item.product_variant_id || null,
      q: item.quantity,
      pr: item.price,
    }));
    const cartItemsMeta = JSON.stringify(slimItems);

    // Create Stripe Checkout Session for subscription
    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomer.id,
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${baseDomain}${pathPrefix}/subscription-confirmation?subscription_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseDomain}${pathPrefix}/checkout?type=subscription`,
      payment_method_collection: 'always',
      billing_address_collection: 'auto',
      allow_promotion_codes: true,
      subscription_data: {
        description: `Recurring delivery every ${interval_days} days`,
        metadata: {
          store_id: store_id,
          customer_id: customer.id,
          store_slug: storeSlug,
          shipping_address: JSON.stringify(shipping_address),
          cart_items: cartItemsMeta,
          interval_days: interval_days.toString(),
          subtotal: subtotal.toFixed(2),
          shipping_cost: shippingCost.toFixed(2),
          total_price: totalPrice.toFixed(2),
        },
      },
      custom_text: {
        submit: {
          message: `You'll be charged £${totalPrice.toFixed(2)} every ${interval_days} days`,
        },
      },
      metadata: {
        store_id: store_id,
        customer_id: customer.id,
        store_slug: storeSlug,
        shipping_address: JSON.stringify(shipping_address),
        cart_items: cartItemsMeta,
        interval_days: interval_days.toString(),
        subtotal: subtotal.toFixed(2),
        shipping_cost: shippingCost.toFixed(2),
        total_price: totalPrice.toFixed(2),
      },
    });

    // Store checkout session metadata in database for webhook processing
    // The actual subscription will be created by the Stripe webhook after payment
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Store pending checkout session
      await client.query(
        `INSERT INTO checkout_sessions 
         (session_id, store_id, customer_id, session_type, metadata, created_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (session_id) DO NOTHING`,
        [
          checkoutSession.id,
          store_id,
          customer.id,
          'subscription',
          JSON.stringify({
            shipping_address,
            items,
            interval_days,
            subtotal,
            shipping_cost: shippingCost,
            total_price: totalPrice,
          }),
        ]
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        checkout_url: checkoutSession.url,
        session_id: checkoutSession.id,
      }, { status: 201 });

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

  } catch (error: any) {
    console.error('Create subscription from cart error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create subscription' },
      { status: 500 }
    );
  }
}
