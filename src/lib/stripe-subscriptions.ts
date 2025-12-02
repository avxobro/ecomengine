/**
 * Stripe Subscription Utilities
 * 
 * Helper functions for managing Stripe subscriptions for multi-pack drink subscriptions
 * Supports: 6-pack and 12-pack subscriptions with 15-day and 30-day intervals
 */

import { stripe, formatAmountForStripe } from './stripe';
import Stripe from 'stripe';
import type { Subscription } from './types';

export type PackSize = 6 | 12;
export type IntervalDays = 15 | 30;

/**
 * Create a Stripe Price for a subscription plan
 * This creates a recurring price that can be used in subscriptions
 */
export async function createSubscriptionPrice(params: {
  productId: string; // Stripe Product ID
  amount: number; // Price in pounds
  packSize: PackSize;
  intervalDays: IntervalDays;
  currency?: string;
}): Promise<Stripe.Price> {
  const { productId, amount, packSize, intervalDays, currency = 'gbp' } = params;

  // Convert interval_days to Stripe interval format
  // Stripe supports: day, week, month, year
  let interval: 'day' | 'week' | 'month' | 'year';
  let intervalCount: number;

  if (intervalDays === 15) {
    interval = 'day';
    intervalCount = 15;
  } else if (intervalDays === 30) {
    interval = 'day';
    intervalCount = 30;
  } else {
    throw new Error(`Unsupported interval: ${intervalDays} days. Only 15 and 30 days are supported.`);
  }

  const price = await stripe.prices.create({
    product: productId,
    unit_amount: formatAmountForStripe(amount, currency),
    currency: currency,
    recurring: {
      interval: interval,
      interval_count: intervalCount,
    },
    metadata: {
      pack_size: packSize.toString(),
      interval_days: intervalDays.toString(),
    },
  });

  return price;
}

/**
 * Create a Stripe Customer (if doesn't exist) or retrieve existing
 */
export async function getOrCreateStripeCustomer(params: {
  email: string;
  name: string;
  customerId?: string; // Our internal customer ID
  metadata?: Record<string, string>;
}): Promise<Stripe.Customer> {
  const { email, name, customerId, metadata = {} } = params;

  // Search for existing customer by email
  const existingCustomers = await stripe.customers.list({
    email: email,
    limit: 1,
  });

  if (existingCustomers.data.length > 0) {
    return existingCustomers.data[0];
  }

  // Create new customer
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: {
      ...metadata,
      internal_customer_id: customerId || '',
    },
  });

  return customer;
}

/**
 * Create a Stripe Subscription
 */
export async function createStripeSubscription(params: {
  customerId: string; // Stripe Customer ID
  priceId: string; // Stripe Price ID
  quantity?: number;
  metadata?: Record<string, string>;
  shippingAddress?: any;
}): Promise<Stripe.Subscription> {
  const { customerId, priceId, quantity = 1, metadata = {}, shippingAddress } = params;

  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [
      {
        price: priceId,
        quantity: quantity,
      },
    ],
    metadata: metadata,
    expand: ['latest_invoice.payment_intent'],
  });

  return subscription;
}

/**
 * Update a Stripe Subscription
 */
export async function updateStripeSubscription(
  subscriptionId: string,
  updates: {
    quantity?: number;
    priceId?: string;
    pause_collection?: { behavior: 'mark_uncollectible' | 'keep_as_draft' | 'void' };
    cancel_at_period_end?: boolean;
    metadata?: Record<string, string>;
  }
): Promise<Stripe.Subscription> {
  const updateParams: Stripe.SubscriptionUpdateParams = {};

  if (updates.quantity !== undefined) {
    updateParams.items = [
      {
        id: (await stripe.subscriptions.retrieve(subscriptionId)).items.data[0].id,
        quantity: updates.quantity,
      },
    ];
  }

  if (updates.priceId) {
    updateParams.items = [
      {
        id: (await stripe.subscriptions.retrieve(subscriptionId)).items.data[0].id,
        price: updates.priceId,
      },
    ];
  }

  if (updates.pause_collection) {
    updateParams.pause_collection = updates.pause_collection;
  }

  if (updates.cancel_at_period_end !== undefined) {
    updateParams.cancel_at_period_end = updates.cancel_at_period_end;
  }

  if (updates.metadata) {
    updateParams.metadata = updates.metadata;
  }

  const subscription = await stripe.subscriptions.update(subscriptionId, updateParams);

  return subscription;
}

/**
 * Cancel a Stripe Subscription
 */
export async function cancelStripeSubscription(
  subscriptionId: string,
  cancelImmediately: boolean = false
): Promise<Stripe.Subscription> {
  if (cancelImmediately) {
    return await stripe.subscriptions.cancel(subscriptionId);
  } else {
    return await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }
}

/**
 * Pause a Stripe Subscription
 */
export async function pauseStripeSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  return await stripe.subscriptions.update(subscriptionId, {
    pause_collection: {
      behavior: 'keep_as_draft',
    },
  });
}

/**
 * Resume a paused Stripe Subscription
 */
export async function resumeStripeSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
  return await stripe.subscriptions.update(subscriptionId, {
    pause_collection: null,
  });
}

/**
 * Get subscription status from Stripe status
 */
export function mapStripeStatusToInternal(stripeStatus: Stripe.Subscription.Status): Subscription['status'] {
  const statusMap: Record<Stripe.Subscription.Status, Subscription['status']> = {
    active: 'active',
    past_due: 'past_due',
    canceled: 'cancelled',
    unpaid: 'unpaid',
    trialing: 'trialing',
    incomplete: 'active', // Treat as active
    incomplete_expired: 'cancelled',
    paused: 'paused',
  };

  return statusMap[stripeStatus] || 'active';
}

/**
 * Calculate next delivery date based on interval
 */
export function calculateNextDeliveryDate(intervalDays: IntervalDays, fromDate?: Date): Date {
  const baseDate = fromDate || new Date();
  const nextDate = new Date(baseDate);
  nextDate.setDate(nextDate.getDate() + intervalDays);
  return nextDate;
}

/**
 * Format subscription plan name
 */
export function formatSubscriptionPlanName(
  productName: string,
  packSize: PackSize,
  intervalDays: IntervalDays
): string {
  return `${packSize}-Pack ${productName} - Every ${intervalDays} Days`;
}

