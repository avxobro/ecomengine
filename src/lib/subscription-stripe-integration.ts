/**
 * Enhanced Subscription Stripe Integration
 * 
 * Automatically creates Stripe Products and Prices for subscription plans
 * Similar to how regular checkout works dynamically
 */

import { stripe, formatAmountForStripe } from './stripe';
import { createSubscriptionPrice } from './stripe-subscriptions';
import pool from './db';
import Stripe from 'stripe';

/**
 * Get or create Stripe Product for a subscription plan
 */
export async function getOrCreateStripeProduct(params: {
  productId: string;
  productName: string;
  storeSlug: string;
  packSize: number;
  intervalDays: number;
}): Promise<Stripe.Product> {
  const { productId, productName, storeSlug, packSize, intervalDays } = params;

  // Create a unique product name for the subscription
  const subscriptionProductName = `${packSize}-Pack ${productName} - Every ${intervalDays} Days`;
  
  // Search for existing product by metadata
  const existingProducts = await stripe.products.search({
    query: `metadata['internal_product_id']:'${productId}' AND metadata['pack_size']:'${packSize}' AND metadata['interval_days']:'${intervalDays}'`,
    limit: 1,
  });

  if (existingProducts.data.length > 0) {
    return existingProducts.data[0];
  }

  // Create new Stripe product
  const product = await stripe.products.create({
    name: subscriptionProductName,
    description: `Subscription for ${subscriptionProductName}`,
    metadata: {
      internal_product_id: productId,
      store_slug: storeSlug,
      pack_size: packSize.toString(),
      interval_days: intervalDays.toString(),
      subscription_product: 'true',
    },
  });

  return product;
}

/**
 * Get or create Stripe Price for a subscription plan
 */
export async function getOrCreateStripePrice(params: {
  productId: string;
  productName: string;
  storeSlug: string;
  packSize: number;
  intervalDays: number;
  price: number;
  currency?: string;
}): Promise<Stripe.Price> {
  const { productId, productName, storeSlug, packSize, intervalDays, price, currency = 'gbp' } = params;

  // Get or create the Stripe product
  const stripeProduct = await getOrCreateStripeProduct({
    productId,
    productName,
    storeSlug,
    packSize,
    intervalDays,
  });

  // Search for existing price
  const existingPrices = await stripe.prices.search({
    query: `product:'${stripeProduct.id}' AND metadata['pack_size']:'${packSize}' AND metadata['interval_days']:'${intervalDays}'`,
    limit: 1,
  });

  if (existingPrices.data.length > 0) {
    const existingPrice = existingPrices.data[0];
    
    // Check if price matches (convert to same units for comparison)
    const existingAmount = existingPrice.unit_amount || 0;
    const newAmount = formatAmountForStripe(price, currency);
    
    if (existingAmount === newAmount) {
      return existingPrice;
    }
  }

  // Create new price using the existing function
  const stripePrice = await createSubscriptionPrice({
    productId: stripeProduct.id,
    amount: price,
    packSize: packSize as 6 | 12, // Type assertion for existing function
    intervalDays: intervalDays as 15 | 30, // Type assertion for existing function
    currency,
  });

  return stripePrice;
}

/**
 * Auto-create Stripe Price when creating subscription plan
 */
export async function createSubscriptionPlanWithStripePrice(params: {
  store_id: string;
  product_id: string;
  name: string;
  description?: string;
  pack_size: number;
  interval_days: number;
  price: number;
}): Promise<{ subscriptionPlan: any; stripePrice: Stripe.Price }> {
  const { store_id, product_id, name, description, pack_size, interval_days, price } = params;

  // Get product and store details
  const productResult = await pool.query(
    `SELECT p.name, s.slug 
     FROM products p 
     JOIN stores s ON p.store_id = s.id 
     WHERE p.id = $1 AND s.id = $2`,
    [product_id, store_id]
  );

  if (productResult.rows.length === 0) {
    throw new Error('Product or store not found');
  }

  const { name: productName, slug: storeSlug } = productResult.rows[0];

  // Create Stripe Price
  const stripePrice = await getOrCreateStripePrice({
    productId: product_id,
    productName,
    storeSlug,
    packSize: pack_size,
    intervalDays: interval_days,
    price,
  });

  // Create subscription plan in database with Stripe Price ID
  const result = await pool.query(
    `INSERT INTO subscription_plans 
     (store_id, product_id, name, description, pack_size, interval_days, price, stripe_price_id, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [store_id, product_id, name, description || null, pack_size, interval_days, price, stripePrice.id, true]
  );

  return {
    subscriptionPlan: result.rows[0],
    stripePrice,
  };
}

/**
 * Update subscription plan and sync with Stripe
 */
export async function updateSubscriptionPlanWithStripePrice(
  planId: string,
  updates: {
    name?: string;
    description?: string;
    price?: number;
    is_active?: boolean;
  }
): Promise<{ subscriptionPlan: any; stripePrice?: Stripe.Price }> {
  // Get current plan
  const currentPlan = await pool.query(
    `SELECT sp.*, p.name as product_name, s.slug as store_slug
     FROM subscription_plans sp
     JOIN products p ON sp.product_id = p.id
     JOIN stores s ON sp.store_id = s.id
     WHERE sp.id = $1`,
    [planId]
  );

  if (currentPlan.rows.length === 0) {
    throw new Error('Subscription plan not found');
  }

  const plan = currentPlan.rows[0];
  let stripePrice: Stripe.Price | undefined;

  // If price is being updated, create new Stripe Price
  if (updates.price && updates.price !== plan.price) {
    stripePrice = await getOrCreateStripePrice({
      productId: plan.product_id,
      productName: plan.product_name,
      storeSlug: plan.store_slug,
      packSize: plan.pack_size,
      intervalDays: plan.interval_days,
      price: updates.price,
    });

    // Update the stripe_price_id in the updates
    updates = { ...updates, stripe_price_id: stripePrice.id } as any;
  }

  // Build update query dynamically
  const updateFields = Object.keys(updates).filter(key => updates[key as keyof typeof updates] !== undefined);
  const updateValues = updateFields.map(field => updates[field as keyof typeof updates]);
  const updateQuery = updateFields.map((field, index) => `${field} = $${index + 2}`).join(', ');

  const result = await pool.query(
    `UPDATE subscription_plans 
     SET ${updateQuery}, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [planId, ...updateValues]
  );

  return {
    subscriptionPlan: result.rows[0],
    stripePrice,
  };
}