import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import pool from '@/lib/db';
import Stripe from 'stripe';
import { generateOrderNumber } from '@/lib/order-utils';
import { ensureSubscribedToList } from '@/lib/klaviyo';
import { sendEmail } from '@/lib/emails/email-client';
import { calculateReverseVAT } from '@/lib/vat';
import { createShipStationOrder, formatOrderForShipStation } from '@/lib/shipstation';

// Disable body parsing, we need the raw body for webhook signature verification
export const runtime = 'nodejs';

// Get the raw body as a buffer
async function getRawBody(request: NextRequest): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  const reader = request.body?.getReader();

  if (!reader) {
    throw new Error('Request body is not available');
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }

  // Combine all chunks into a single buffer
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }

  return Buffer.from(result);
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  try {
    const rawBody = await getRawBody(request);
    const signature = request.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'No signature provided' },
        { status: 400 }
      );
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret
      ) as Stripe.Event;
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: `Webhook signature verification failed: ${err.message}` },
        { status: 400 }
      );
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;

        // Check if this is a subscription checkout
        if (session.mode === 'subscription') {
          // Handle subscription checkout
          const client = await pool.connect();
          try {
            await client.query('BEGIN');

            const metadata = session.metadata;
            if (!metadata) {
              throw new Error('Session metadata is missing');
            }

            // Get the Stripe subscription ID from the session
            const stripeSubscriptionId = session.subscription as string;

            if (!stripeSubscriptionId) {
              throw new Error('No subscription ID in session');
            }

            // Fetch the subscription from Stripe to get metadata and period dates
            const stripeSubscriptionResponse = await stripe.subscriptions.retrieve(stripeSubscriptionId);
            const stripeSubscription = stripeSubscriptionResponse as any;

            // Get metadata from subscription and session
            const subscriptionMetadata = stripeSubscription.metadata || {};
            const interval_days_str = subscriptionMetadata.interval_days || metadata.interval_days;

            const store_id = metadata.store_id;
            const customer_id = metadata.customer_id;
            const interval_days = parseInt(interval_days_str || '30');

            // Cart items & shipping stored in checkout_sessions DB table (not Stripe metadata due to 500 char limit)
            // Fall back to Stripe metadata for backwards compatibility with older sessions
            let cart_items: any[] = [];
            let shipping_address: any = null;

            const dbSession = await client.query(
              'SELECT metadata FROM checkout_sessions WHERE session_id = $1',
              [session.id]
            );

            if (dbSession.rows.length > 0 && dbSession.rows[0].metadata) {
              const dbMeta = typeof dbSession.rows[0].metadata === 'string'
                ? JSON.parse(dbSession.rows[0].metadata)
                : dbSession.rows[0].metadata;
              cart_items = dbMeta.items || [];
              shipping_address = dbMeta.shipping_address || null;
            }

            // Backwards compat: fall back to Stripe metadata if DB didn't have items
            if (cart_items.length === 0) {
              const cart_items_str = subscriptionMetadata.cart_items || metadata.cart_items;
              const shipping_address_str = subscriptionMetadata.shipping_address || metadata.shipping_address;
              if (cart_items_str) {
                const cart_items_raw = JSON.parse(cart_items_str);
                cart_items = cart_items_raw.map((item: any) => ({
                  product_id: item.product_id || item.p,
                  product_variant_id: item.product_variant_id || item.v || null,
                  quantity: item.quantity || item.q,
                  price: item.price || item.pr,
                }));
              }
              if (shipping_address_str) {
                shipping_address = JSON.parse(shipping_address_str);
              }
            }

            console.log('DEBUG - Subscription webhook metadata:', {
              store_id,
              customer_id,
              cart_items_count: cart_items.length,
              cart_items: JSON.stringify(cart_items),
              interval_days,
              source: dbSession.rows.length > 0 ? 'database' : 'stripe_metadata',
            });

            // Calculate total price from items
            const totalPrice = cart_items.reduce((sum: number, item: any) =>
              sum + (item.price * item.quantity), 0
            );

            // Get period dates from subscription
            const periodStart = stripeSubscription.current_period_start
              ? new Date(stripeSubscription.current_period_start * 1000)
              : new Date();
            const periodEnd = stripeSubscription.current_period_end
              ? new Date(stripeSubscription.current_period_end * 1000)
              : new Date(Date.now() + (interval_days * 24 * 60 * 60 * 1000));

            // Create subscription in database
            const subscriptionResult = await client.query(
              `INSERT INTO subscriptions 
               (store_id, customer_id, subscription_plan_id, stripe_subscription_id, stripe_customer_id, 
                status, quantity, price, current_period_start, current_period_end, shipping_address, interval_days, pack_size)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
               RETURNING id`,
              [
                store_id,
                customer_id,
                null, // No subscription plan needed
                stripeSubscriptionId,
                session.customer as string,
                stripeSubscription.status,
                cart_items.reduce((sum: number, item: any) => sum + item.quantity, 0),
                totalPrice,
                periodStart,
                periodEnd,
                JSON.stringify(shipping_address),
                interval_days,
                12, // Default pack size to 12 for now
              ]
            );

            const subscriptionId = subscriptionResult.rows[0].id;

            console.log(`DEBUG - Created subscription ${subscriptionId}, inserting ${cart_items.length} items`);

            // Insert subscription items
            if (cart_items.length === 0) {
              console.error('ERROR - No cart items to insert for subscription!');
              throw new Error('No cart items provided for subscription');
            }

            for (const item of cart_items) {
              console.log('DEBUG - Inserting subscription item:', {
                subscriptionId,
                product_id: item.product_id,
                product_variant_id: item.product_variant_id,
                quantity: item.quantity,
                price: item.price,
              });

              await client.query(
                `INSERT INTO subscription_items (subscription_id, product_id, product_variant_id, quantity, price_at_subscription)
                 VALUES ($1, $2, $3, $4, $5)`,
                [subscriptionId, item.product_id, item.product_variant_id || null, item.quantity, item.price]
              );
            }

            // Insert subscription history
            await client.query(
              `INSERT INTO subscription_history (subscription_id, event_type, event_data)
               VALUES ($1, $2, $3)`,
              [
                subscriptionId,
                'created',
                JSON.stringify({
                  stripe_subscription_id: stripeSubscriptionId,
                  stripe_checkout_session_id: session.id,
                  status: stripeSubscription.status,
                  created_from: 'checkout',
                  items: cart_items,
                }),
              ]
            );

            // Update checkout session record
            await client.query(
              `UPDATE checkout_sessions 
               SET processed_at = NOW(), subscription_id = $1
               WHERE session_id = $2`,
              [subscriptionId, session.id]
            );

            await client.query('COMMIT');
            console.log(`Subscription ${subscriptionId} created from Stripe session ${session.id}`);

            // Create initial order for the subscription (after commit so subscription exists)
            try {
              const orderClient = await pool.connect();
              try {
                await orderClient.query('BEGIN');

                // Generate order number
                const { generateOrderNumber } = await import('@/lib/order-utils');
                const order_number = await generateOrderNumber();

                // Calculate shipping cost
                const { calculateShippingCost } = await import('@/lib/shipping-config');
                const shippingCost = calculateShippingCost(totalPrice, 'standard');
                const orderTotal = totalPrice + shippingCost;

                // Create initial order
                const orderResult = await orderClient.query(
                  `INSERT INTO orders (
                    store_id, customer_id, order_number, status, 
                    total_amount, subtotal_amount, shipping_amount,
                    shipping_address, billing_address
                  )
                   VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                   RETURNING id, order_number`,
                  [
                    store_id,
                    customer_id,
                    order_number,
                    'confirmed',
                    orderTotal,
                    totalPrice,
                    shippingCost,
                    JSON.stringify(shipping_address),
                    JSON.stringify(shipping_address),
                  ]
                );

                const order = orderResult.rows[0];

                // Create order items from subscription items
                for (const item of cart_items) {
                  await orderClient.query(
                    `INSERT INTO order_items (
                      order_id, product_id, product_variant_id, quantity, price_at_purchase
                    )
                     VALUES ($1, $2, $3, $4, $5)`,
                    [
                      order.id,
                      item.product_id,
                      item.product_variant_id || null,
                      item.quantity,
                      item.price,
                    ]
                  );

                  // Update inventory
                  if (item.product_variant_id) {
                    await orderClient.query(
                      `UPDATE inventory 
                       SET quantity = quantity - $1, reserved = GREATEST(0, reserved - $1)
                       WHERE product_variant_id = $2`,
                      [item.quantity, item.product_variant_id]
                    );
                  }
                }

                // Link order to subscription
                await orderClient.query(
                  `INSERT INTO subscription_orders (subscription_id, order_id, delivery_date)
                   VALUES ($1, $2, $3)`,
                  [subscriptionId, order.id, periodEnd]
                );

                // Create payment record
                const paymentIntentId = typeof session.payment_intent === 'string'
                  ? session.payment_intent
                  : session.payment_intent?.id || session.id;

                await orderClient.query(
                  `INSERT INTO payments (order_id, stripe_payment_id, amount, status)
                   VALUES ($1, $2, $3, $4)`,
                  [order.id, paymentIntentId, orderTotal, 'completed']
                );

                await orderClient.query('COMMIT');
                console.log(`Initial subscription order ${order.order_number} created for subscription ${subscriptionId}`);

                // Send order confirmation emails (after commit)
                const customerResult = await pool.query(
                  'SELECT email, name FROM customers WHERE id = $1',
                  [customer_id]
                );

                const storeInfoResult = await pool.query(
                  'SELECT slug, name FROM stores WHERE id = $1',
                  [store_id]
                );

                if (customerResult.rows.length > 0 && storeInfoResult.rows.length > 0) {
                  const customer = customerResult.rows[0];
                  const storeInfo = storeInfoResult.rows[0];
                  const brand = storeInfo.slug === 'bubblo' ? 'bubblo' : 'fonzo';

                  // Get order items with variant info for email
                  const orderItemsResult = await pool.query(
                    `SELECT 
                      oi.quantity, 
                      oi.price_at_purchase, 
                      p.name as product_name,
                      COALESCE(
                        string_agg(vov.display_value, ', ' ORDER BY vo.display_name) FILTER (WHERE vov.display_value IS NOT NULL),
                        ''
                      ) as variant_options
                     FROM order_items oi
                     JOIN products p ON oi.product_id = p.id
                     LEFT JOIN product_variants pv ON oi.product_variant_id = pv.id
                     LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
                     LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
                     LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
                     WHERE oi.order_id = $1
                     GROUP BY oi.id, oi.quantity, oi.price_at_purchase, p.name`,
                    [order.id]
                  );

                  const orderItems = orderItemsResult.rows.map((item: any) => {
                    let itemName = item.product_name;
                    if (item.variant_options && item.variant_options.trim() !== '') {
                      itemName = `${item.product_name} (${item.variant_options})`;
                    }
                    return {
                      name: itemName,
                      quantity: item.quantity,
                      price: `£${parseFloat(item.price_at_purchase.toString()).toFixed(2)}`,
                      variant: item.variant_options && item.variant_options.trim() !== '' ? item.variant_options : undefined,
                    };
                  });

                  let shippingAddressHtml = '';
                  if (shipping_address) {
                    shippingAddressHtml = `
                      <strong>${shipping_address.full_name || ''}</strong><br>
                      ${shipping_address.address_line1 || ''}<br>
                      ${shipping_address.address_line2 ? `${shipping_address.address_line2}<br>` : ''}
                      ${shipping_address.city || ''}, ${shipping_address.postcode || ''}<br>
                      ${shipping_address.phone ? `Phone: ${shipping_address.phone}` : ''}
                    `;
                  }

                  // Send customer confirmation email
                  try {
                    const { sendEmail } = await import('@/lib/emails/email-client');

                    // Determine brand URL
                    let brandUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.drinkbubblo.com';
                    // ALWAYS include the slug for now to ensure reliability
                    let urlPathPrefix = `/${storeInfo.slug}`;

                    if (storeInfo.slug === 'bubblo' && process.env.BUBBLO_DOMAIN) {
                      brandUrl = `https://${process.env.BUBBLO_DOMAIN}`;
                    } else if (storeInfo.slug === 'fonzo' && process.env.FONZO_DOMAIN) {
                      brandUrl = `https://${process.env.FONZO_DOMAIN}`;
                    }

                    await sendEmail({
                      to: customer.email,
                      subject: `Subscription Order Confirmation - ${order.order_number}`,
                      brand: brand,
                      template: 'subscription-order-confirmation',
                      data: {
                        customer_name: customer.name,
                        customer_email: customer.email,
                        order_number: order.order_number,
                        order_date: new Date().toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }),
                        payment_status: 'Paid',
                        order_total: `£${orderTotal.toFixed(2)}`,
                        shipping_amount: shippingCost > 0 ? `£${shippingCost.toFixed(2)}` : null,
                        shipping_address: shippingAddressHtml,
                        order_items: orderItems,
                        order_url: `${brandUrl}${urlPathPrefix}/order-confirmation?order=${order.order_number}`,
                        interval_days: interval_days,
                        next_delivery_date: periodEnd.toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }),
                        subscription_url: `${brandUrl}${urlPathPrefix}/account/dashboard`,
                      },
                    });
                    console.log(`Subscription order confirmation email sent to ${customer.email}`);
                  } catch (emailError) {
                    console.error('Failed to send subscription order confirmation email:', emailError);
                  }

                  // Send admin alert emails
                  const adminEmails = [
                    process.env.ADMIN_ORDER_ALERTS_EMAIL_1,
                    process.env.ADMIN_ORDER_ALERTS_EMAIL_2,
                  ].filter(Boolean);

                  if (adminEmails.length > 0) {
                    const managementBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.drinkbubblo.com';
                    await Promise.all(adminEmails.map(async (adminEmail) => {
                      try {
                        const { sendEmail } = await import('@/lib/emails/email-client');
                        await sendEmail({
                          to: adminEmail!,
                          subject: `🔄 New Subscription Order - ${order.order_number}`,
                          brand: brand,
                          template: 'admin-order-alert',
                          data: {
                            customer_name: customer.name,
                            customer_email: customer.email,
                            customer_phone: shipping_address?.phone || customer.phone || '',
                            order_number: order.order_number,
                            order_date: new Date().toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            }),
                            payment_status: 'Paid',
                            order_total: `£${orderTotal.toFixed(2)}`,
                            shipping_address: shippingAddressHtml,
                            order_items: orderItems,
                            order_url: `${managementBaseUrl}/management/orders/${order.id}`,
                          },
                        });
                        console.log(`Admin subscription order alert sent to ${adminEmail}`);
                      } catch (adminEmailError) {
                        console.error(`Failed to send admin alert to ${adminEmail}:`, adminEmailError);
                      }
                    }));
                  }

                  // Push to ShipStation (only for Bubblo)
                  if (storeInfo.slug === 'bubblo') {
                    try {
                      // Get order items with SKUs for ShipStation
                      const itemsForShipStation = orderItemsResult.rows.map((item: any) => {
                        // Generate SKU from product name and variant
                        let sku = item.product_name.replace(/\s+/g, '-').toUpperCase();
                        if (item.variant_options && item.variant_options.trim() !== '') {
                          sku += `-${item.variant_options.replace(/\s+/g, '-').toUpperCase()}`;
                        }

                        return {
                          sku,
                          name: item.variant_options && item.variant_options.trim() !== ''
                            ? `${item.product_name} (${item.variant_options})`
                            : item.product_name,
                          quantity: item.quantity,
                          price: parseFloat(item.price_at_purchase.toString()),
                        };
                      });

                      console.log('DEBUG - ShipStation items (Subscription Initial):', JSON.stringify(itemsForShipStation, null, 2));

                      const shipStationOrder = formatOrderForShipStation(
                        order.order_number,
                        customer.email,
                        shipping_address,
                        itemsForShipStation,
                        orderTotal,
                        shippingCost
                      );

                      console.log('DEBUG - ShipStation order payload (Subscription Initial):', JSON.stringify(shipStationOrder, null, 2));

                      await createShipStationOrder(shipStationOrder);
                      console.log(`Subscription Initial Order ${order.order_number} pushed to ShipStation`);
                    } catch (shipStationError) {
                      console.error('Failed to push subscription initial order to ShipStation:', shipStationError);
                    }
                  }
                }

              } catch (orderError) {
                await orderClient.query('ROLLBACK');
                console.error('Failed to create initial subscription order:', orderError);
                // Don't throw - subscription was created successfully
              } finally {
                orderClient.release();
              }
            } catch (orderError) {
              console.error('Failed to create initial subscription order:', orderError);
              // Don't throw - subscription was created successfully
            }

            // Send confirmation email
            const customerResult = await pool.query(
              'SELECT email, name FROM customers WHERE id = $1',
              [customer_id]
            );

            if (customerResult.rows.length > 0) {
              const customer = customerResult.rows[0];
              // TODO: Send subscription confirmation email
              console.log(`Subscription confirmation email should be sent to ${customer.email}`);
            }

          } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error processing subscription checkout.session.completed:', error);
            throw error;
          } finally {
            client.release();
          }
          break;
        }

        // Handle one-time order checkout
        const client = await pool.connect();
        try {
          await client.query('BEGIN');

          const metadata = session.metadata;
          if (!metadata) {
            throw new Error('Session metadata is missing');
          }

          const store_id = metadata.store_id;
          const customer_id = metadata.customer_id;
          const vat_rate = parseFloat(metadata.vat_rate || '0');
          const vat_registered = metadata.vat_registered === 'true';
          const shipping_address = metadata.shipping_address
            ? JSON.parse(metadata.shipping_address)
            : null;

          // Generate sequential order number (e.g., ORD: 1)
          const order_number = await generateOrderNumber();

          // Calculate VAT breakdown from total amount
          const totalAmount = (session.amount_total || 0) / 100;

          // Extract shipping cost from Stripe session
          // Stripe includes shipping in total_details
          const shippingCostDetails = session.total_details?.amount_shipping || 0;
          const shippingAmount = shippingCostDetails / 100;

          let subtotalAmount = totalAmount - shippingAmount;
          let vatAmount = 0;
          let shippingVatAmount = 0;

          if (vat_registered && vat_rate > 0) {
            // Reverse calculate from VAT-inclusive amounts
            const itemsExVat = Math.round((subtotalAmount / (1 + vat_rate)) * 100) / 100;
            const itemsVat = Math.round((subtotalAmount - itemsExVat) * 100) / 100;

            const shippingExVat = Math.round((shippingAmount / (1 + vat_rate)) * 100) / 100;
            shippingVatAmount = Math.round((shippingAmount - shippingExVat) * 100) / 100;

            subtotalAmount = itemsExVat;
            vatAmount = itemsVat;
          }

          // Create order with VAT information
          const orderResult = await client.query(
            `INSERT INTO orders (
              store_id, customer_id, order_number, status, 
              total_amount, subtotal_amount, vat_amount, vat_rate,
              shipping_amount, shipping_vat_amount,
              shipping_address, billing_address
            )
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
             RETURNING id, order_number, total_amount`,
            [
              store_id,
              customer_id,
              order_number,
              'confirmed',
              totalAmount,
              subtotalAmount,
              vatAmount,
              vat_rate,
              shippingAmount,
              shippingVatAmount,
              shipping_address ? JSON.stringify(shipping_address) : null,
              shipping_address ? JSON.stringify(shipping_address) : null,
            ]
          );

          const order = orderResult.rows[0];

          // Retrieve line items from Stripe
          const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
            expand: ['data.price.product'],
          });

          // Create order items and update inventory
          for (const item of lineItems.data) {
            const product = item.price?.product as any;
            const productId = product?.metadata?.product_id;
            const productVariantId = product?.metadata?.product_variant_id;
            if (!productId) continue;

            const quantity = item.quantity || 1;
            const priceIncVat = (item.price?.unit_amount || 0) / 100;

            // Calculate item-level VAT
            let itemSubtotal = priceIncVat;
            let itemVatAmount = 0;

            if (vat_registered && vat_rate > 0) {
              itemSubtotal = Math.round((priceIncVat / (1 + vat_rate)) * 100) / 100;
              itemVatAmount = Math.round((priceIncVat - itemSubtotal) * 100) / 100;
            }

            // Insert order item with VAT information (include variant_id if available)
            await client.query(
              `INSERT INTO order_items (
                order_id, product_id, product_variant_id, quantity, 
                price_at_purchase, subtotal_amount, vat_amount, vat_rate
              )
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [
                order.id,
                productId,
                productVariantId || null,
                quantity,
                priceIncVat,
                itemSubtotal * quantity,
                itemVatAmount * quantity,
                vat_rate
              ]
            );

            // Update inventory - decrease available quantity
            // Use product_variant_id if available, otherwise skip inventory update
            // (products without variants shouldn't use the variant-based inventory system)
            if (productVariantId) {
              await client.query(
                `UPDATE inventory 
                 SET quantity = quantity - $1, reserved = GREATEST(0, reserved - $1)
                 WHERE product_variant_id = $2`,
                [quantity, productVariantId]
              );
            }
          }

          // Create payment record with VAT information
          const paymentIntentId = typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.payment_intent?.id || null;

          await client.query(
            `INSERT INTO payments (order_id, stripe_payment_id, amount, vat_amount, status)
             VALUES ($1, $2, $3, $4, $5)`,
            [
              order.id,
              paymentIntentId || session.id, // Use payment_intent if available, otherwise session.id
              totalAmount,
              vatAmount,
              'completed',
            ]
          );

          await client.query('COMMIT');
          console.log(`Order ${order.order_number} created from Stripe session ${session.id}`);

          // Get customer email, store info, and order items for email
          // This happens after commit so it doesn't affect the transaction
          const customerResult = await pool.query(
            'SELECT email, name FROM customers WHERE id = $1',
            [customer_id]
          );

          const storeInfoResult = await pool.query(
            'SELECT slug, name FROM stores WHERE id = $1',
            [store_id]
          );

          const orderItemsResult = await pool.query(
            `SELECT 
              oi.quantity, 
              oi.price_at_purchase, 
              p.name as product_name,
              COALESCE(
                string_agg(vov.display_value, ', ' ORDER BY vo.display_name) FILTER (WHERE vov.display_value IS NOT NULL),
                ''
              ) as variant_options
             FROM order_items oi
             JOIN products p ON oi.product_id = p.id
             LEFT JOIN product_variants pv ON oi.product_variant_id = pv.id
             LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
             LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
             LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
             WHERE oi.order_id = $1
             GROUP BY oi.id, oi.quantity, oi.price_at_purchase, p.name`,
            [order.id]
          );

          // Push order to ShipStation for fulfillment (only for Bubblo initially)
          if (storeInfoResult.rows.length > 0 && storeInfoResult.rows[0].slug === 'bubblo') {
            try {
              // Parse shipping address
              const shippingAddressObj = shipping_address
                ? (typeof shipping_address === 'string' ? JSON.parse(shipping_address) : shipping_address)
                : null;

              if (shippingAddressObj) {
                // Get order items with SKUs for ShipStation
                const itemsForShipStation = orderItemsResult.rows.map((item: any) => {
                  // Generate SKU from product name and variant
                  let sku = item.product_name.replace(/\s+/g, '-').toUpperCase();
                  if (item.variant_options && item.variant_options.trim() !== '') {
                    sku += `-${item.variant_options.replace(/\s+/g, '-').toUpperCase()}`;
                  }

                  return {
                    sku,
                    name: item.variant_options && item.variant_options.trim() !== ''
                      ? `${item.product_name} (${item.variant_options})`
                      : item.product_name,
                    quantity: item.quantity,
                    price: parseFloat(item.price_at_purchase.toString()),
                  };
                });

                console.log('DEBUG - ShipStation items:', JSON.stringify(itemsForShipStation, null, 2));

                const shipStationOrder = formatOrderForShipStation(
                  order.order_number,
                  customerResult.rows[0]?.email || '',
                  shippingAddressObj,
                  itemsForShipStation,
                  totalAmount,
                  shippingAmount
                );

                console.log('DEBUG - ShipStation order payload:', JSON.stringify(shipStationOrder, null, 2));

                await createShipStationOrder(shipStationOrder);
                console.log(`Order ${order.order_number} pushed to ShipStation`);
              }
            } catch (shipStationError) {
              // Log error but don't fail order creation if ShipStation push fails
              console.error('Failed to push order to ShipStation:', shipStationError);
            }
          }

          if (customerResult.rows.length > 0 && storeInfoResult.rows.length > 0) {
            const customer = customerResult.rows[0];
            const storeInfo = storeInfoResult.rows[0];
            const brand = storeInfo.slug === 'bubblo' ? 'bubblo' : 'fonzo';
            const nameParts = customer.name ? customer.name.split(' ') : [];
            const firstName = nameParts[0] || '';
            const lastName = nameParts.slice(1).join(' ') || '';

            // Format order items for email
            // Note: variant_options is a string from string_agg, not an array
            const orderItems = orderItemsResult.rows.map((item: any) => {
              let itemName = item.product_name;
              if (item.variant_options && item.variant_options.trim() !== '') {
                itemName = `${item.product_name} (${item.variant_options})`;
              }
              return {
                name: itemName,
                quantity: item.quantity,
                price: `£${parseFloat(item.price_at_purchase.toString()).toFixed(2)}`,
                variant: item.variant_options && item.variant_options.trim() !== '' ? item.variant_options : undefined,
              };
            });

            // Format shipping address
            let shippingAddressHtml = '';
            let shippingAddressObj: any = null;
            if (shipping_address) {
              shippingAddressObj = typeof shipping_address === 'string' ? JSON.parse(shipping_address) : shipping_address;
              shippingAddressHtml = `
                <strong>${shippingAddressObj.full_name || ''}</strong><br>
                ${shippingAddressObj.address_line1 || ''}<br>
                ${shippingAddressObj.address_line2 ? `${shippingAddressObj.address_line2}<br>` : ''}
                ${shippingAddressObj.city || ''}, ${shippingAddressObj.postcode || ''}<br>
                ${shippingAddressObj.phone ? `Phone: ${shippingAddressObj.phone}` : ''}
              `;
            }

            // Send order confirmation email
            try {
              // Determine brand URL
              let brandUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.drinkbubblo.com';
              // ALWAYS include the slug for now to ensure reliability
              let urlPathPrefix = `/${storeInfo.slug}`;

              if (storeInfo.slug === 'bubblo' && process.env.BUBBLO_DOMAIN) {
                brandUrl = `https://${process.env.BUBBLO_DOMAIN}`;
              } else if (storeInfo.slug === 'fonzo' && process.env.FONZO_DOMAIN) {
                brandUrl = `https://${process.env.FONZO_DOMAIN}`;
              }

              await sendEmail({
                to: customer.email,
                subject: `Order Confirmation - ${order.order_number}`,
                brand: brand,
                template: 'order-confirmation',
                data: {
                  customer_name: customer.name || firstName,
                  customer_email: customer.email,
                  order_number: order.order_number,
                  order_date: new Date().toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  }),
                  payment_status: 'Paid',
                  order_total: `£${totalAmount.toFixed(2)}`,
                  shipping_amount: shippingAmount > 0 ? `£${shippingAmount.toFixed(2)}` : null,
                  shipping_address: shippingAddressHtml,
                  order_items: orderItems,
                  order_url: `${brandUrl}${urlPathPrefix}/order-confirmation?order=${order.order_number}`,
                },
              });
              console.log(`Order confirmation email sent to ${customer.email} for order ${order.order_number}`);
            } catch (emailError) {
              // Log error but don't fail order creation if email fails
              console.error('Failed to send order confirmation email:', emailError);
            }

            // Send admin order alert emails
            const adminEmails = [
              process.env.ADMIN_ORDER_ALERTS_EMAIL_1,
              process.env.ADMIN_ORDER_ALERTS_EMAIL_2,
            ].filter(Boolean); // Remove any undefined/null values

            if (adminEmails.length > 0) {
              const managementBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.drinkbubblo.com';
              const orderTotal = `£${order.total_amount ? parseFloat(order.total_amount.toString()).toFixed(2) : parseFloat(((session.amount_total || 0) / 100).toString()).toFixed(2)}`;

              // Send to all admin emails
              await Promise.all(adminEmails.map(async (adminEmail) => {
                try {
                  await sendEmail({
                    to: adminEmail!,
                    subject: `🚨 New Order Alert - ${order.order_number}`,
                    brand: brand,
                    template: 'admin-order-alert',
                    data: {
                      customer_name: customer.name || firstName,
                      customer_email: customer.email,
                      customer_phone: shippingAddressObj?.phone || customer.phone || '',
                      order_number: order.order_number,
                      order_date: new Date().toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      }),
                      payment_status: 'Paid',
                      order_total: orderTotal,
                      shipping_address: shippingAddressHtml,
                      order_items: orderItems,
                      order_url: `${managementBaseUrl}/management/orders/${order.id}`,
                    },
                  });
                  console.log(`Admin order alert email sent to ${adminEmail} for order ${order.order_number}`);
                } catch (adminEmailError) {
                  // Log error but don't fail order creation if admin email fails
                  console.error(`Failed to send admin order alert email to ${adminEmail}:`, adminEmailError);
                }
              }));
            }

            // Add to Klaviyo list (use store slug from storeInfo)
            try {
              await ensureSubscribedToList(customer.email, storeInfo.slug as 'bubblo' | 'fonzo', {
                first_name: firstName,
                last_name: lastName,
                properties: {
                  store_id: store_id,
                  first_order_date: new Date().toISOString(),
                },
              });
            } catch (error) {
              // Log error but don't fail order creation if Klaviyo fails
              console.error(`Failed to add customer to Klaviyo (${storeInfo.slug}):`, error);
            }
          }

        } catch (error) {
          await client.query('ROLLBACK');
          console.error('Error processing checkout.session.completed:', error);
          throw error;
        } finally {
          client.release();
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        // Update payment status if order exists
        await pool.query(
          `UPDATE payments 
           SET status = 'completed', updated_at = CURRENT_TIMESTAMP
           WHERE stripe_payment_id = $1`,
          [paymentIntent.id]
        );
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;

        // Update payment status
        await pool.query(
          `UPDATE payments 
           SET status = 'failed', updated_at = CURRENT_TIMESTAMP
           WHERE stripe_payment_id = $1`,
          [paymentIntent.id]
        );
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;

        // Find payment and create refund record
        const paymentResult = await pool.query(
          'SELECT id, order_id FROM payments WHERE stripe_payment_id = $1',
          [charge.payment_intent as string]
        );

        if (paymentResult.rows.length > 0) {
          const payment = paymentResult.rows[0];

          await pool.query(
            `INSERT INTO refunds (payment_id, amount, reason, status)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT DO NOTHING`,
            [
              payment.id,
              (charge.amount_refunded || 0) / 100,
              'Refunded via Stripe',
              'completed',
            ]
          );
        }
        break;
      }

      // Subscription Events
      case 'customer.subscription.created': {
        const subscription = event.data.object as Stripe.Subscription;
        const stripeSubscription = subscription as any;

        // Safely parse timestamps
        const currentPeriodStart = stripeSubscription.current_period_start
          ? new Date(stripeSubscription.current_period_start * 1000)
          : null;
        const currentPeriodEnd = stripeSubscription.current_period_end
          ? new Date(stripeSubscription.current_period_end * 1000)
          : null;

        // Update subscription status in database
        await pool.query(
          `UPDATE subscriptions 
           SET status = $1, 
               current_period_start = COALESCE($2, current_period_start),
               current_period_end = COALESCE($3, current_period_end),
               updated_at = CURRENT_TIMESTAMP
           WHERE stripe_subscription_id = $4`,
          [
            subscription.status === 'active' ? 'active' : 'trialing',
            currentPeriodStart,
            currentPeriodEnd,
            subscription.id,
          ]
        );

        // Add to subscription history
        const subResult = await pool.query(
          'SELECT id FROM subscriptions WHERE stripe_subscription_id = $1',
          [subscription.id]
        );

        if (subResult.rows.length > 0) {
          await pool.query(
            `INSERT INTO subscription_history (subscription_id, event_type, event_data)
             VALUES ($1, $2, $3)`,
            [
              subResult.rows[0].id,
              'created',
              JSON.stringify({ stripe_subscription_id: subscription.id, status: subscription.status }),
            ]
          );
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const stripeSubscription = subscription as any;

        const { mapStripeStatusToInternal } = await import('@/lib/stripe-subscriptions');
        const status = mapStripeStatusToInternal(subscription.status);

        // Safely parse timestamps
        const currentPeriodStart = stripeSubscription.current_period_start
          ? new Date(stripeSubscription.current_period_start * 1000)
          : null;
        const currentPeriodEnd = stripeSubscription.current_period_end
          ? new Date(stripeSubscription.current_period_end * 1000)
          : null;
        const canceledAt = stripeSubscription.canceled_at
          ? new Date(stripeSubscription.canceled_at * 1000)
          : null;

        // Update subscription in database
        await pool.query(
          `UPDATE subscriptions 
           SET status = $1,
               current_period_start = COALESCE($2, current_period_start),
               current_period_end = COALESCE($3, current_period_end),
               cancel_at_period_end = $4,
               cancelled_at = $5,
               updated_at = CURRENT_TIMESTAMP
           WHERE stripe_subscription_id = $6`,
          [
            status,
            currentPeriodStart,
            currentPeriodEnd,
            stripeSubscription.cancel_at_period_end || false,
            canceledAt,
            subscription.id,
          ]
        );

        // Add to subscription history
        const subResult = await pool.query(
          'SELECT id FROM subscriptions WHERE stripe_subscription_id = $1',
          [subscription.id]
        );

        if (subResult.rows.length > 0) {
          await pool.query(
            `INSERT INTO subscription_history (subscription_id, event_type, event_data)
             VALUES ($1, $2, $3)`,
            [
              subResult.rows[0].id,
              'updated',
              JSON.stringify({
                status: subscription.status,
                cancel_at_period_end: stripeSubscription.cancel_at_period_end,
              }),
            ]
          );
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;

        // Mark subscription as cancelled
        await pool.query(
          `UPDATE subscriptions 
           SET status = 'cancelled',
               cancelled_at = CURRENT_TIMESTAMP,
               updated_at = CURRENT_TIMESTAMP
           WHERE stripe_subscription_id = $1`,
          [subscription.id]
        );

        // Add to subscription history
        const subResult = await pool.query(
          'SELECT id FROM subscriptions WHERE stripe_subscription_id = $1',
          [subscription.id]
        );

        if (subResult.rows.length > 0) {
          await pool.query(
            `INSERT INTO subscription_history (subscription_id, event_type, event_data)
             VALUES ($1, $2, $3)`,
            [
              subResult.rows[0].id,
              'cancelled',
              JSON.stringify({ stripe_subscription_id: subscription.id }),
            ]
          );
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as any;

        // Check if this is a subscription invoice
        if (invoice.subscription) {
          const subscriptionId = typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription.id;

          // Find subscription in database (updated to work without subscription_plans)
          const subResult = await pool.query(
            `SELECT s.* 
             FROM subscriptions s
             WHERE s.stripe_subscription_id = $1`,
            [subscriptionId]
          );

          if (subResult.rows.length > 0) {
            const subscription = subResult.rows[0];

            // Get subscription items
            const itemsResult = await pool.query(
              `SELECT si.*, p.name as product_name
               FROM subscription_items si
               JOIN products p ON si.product_id = p.id
               WHERE si.subscription_id = $1`,
              [subscription.id]
            );

            if (itemsResult.rows.length === 0) {
              console.error(`No items found for subscription ${subscription.id}`);
              break;
            }

            const subscriptionItems = itemsResult.rows;
            const client = await pool.connect();

            try {
              await client.query('BEGIN');

              // Generate sequential order number (e.g., ORD: 1)
              const order_number = await generateOrderNumber();

              // Parse shipping address
              const shippingAddress = typeof subscription.shipping_address === 'string'
                ? JSON.parse(subscription.shipping_address)
                : subscription.shipping_address;

              // Create order for subscription delivery
              const orderResult = await client.query(
                `INSERT INTO orders (store_id, customer_id, order_number, status, total_amount, shipping_address, billing_address)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)
                 RETURNING id, order_number, total_amount`,
                [
                  subscription.store_id,
                  subscription.customer_id,
                  order_number,
                  'confirmed',
                  (invoice.amount_paid || 0) / 100,
                  JSON.stringify(shippingAddress),
                  JSON.stringify(shippingAddress),
                ]
              );

              const order = orderResult.rows[0];

              // Create order items from subscription items
              for (const item of subscriptionItems) {
                await client.query(
                  `INSERT INTO order_items (order_id, product_id, product_variant_id, quantity, price_at_purchase)
                   VALUES ($1, $2, $3, $4, $5)`,
                  [
                    order.id,
                    item.product_id,
                    item.product_variant_id || null,
                    item.quantity,
                    item.price_at_subscription,
                  ]
                );

                // Update inventory
                await client.query(
                  `UPDATE inventory 
                   SET quantity = quantity - $1
                   WHERE product_id = $2`,
                  [item.quantity, item.product_id]
                );
              }

              // Link order to subscription
              await client.query(
                `INSERT INTO subscription_orders (subscription_id, order_id, delivery_date)
                 VALUES ($1, $2, $3)`,
                [
                  subscription.id,
                  order.id,
                  new Date((subscription as any).current_period_end),
                ]
              );

              // Create payment record
              const paymentIntentId = typeof invoice.payment_intent === 'string'
                ? invoice.payment_intent
                : invoice.payment_intent?.id || invoice.id;

              await client.query(
                `INSERT INTO payments (order_id, stripe_payment_id, amount, status)
                 VALUES ($1, $2, $3, $4)`,
                [
                  order.id,
                  paymentIntentId,
                  (invoice.amount_paid || 0) / 100,
                  'completed',
                ]
              );

              // Add to subscription history
              await client.query(
                `INSERT INTO subscription_history (subscription_id, event_type, event_data)
                 VALUES ($1, $2, $3)`,
                [
                  subscription.id,
                  'renewed',
                  JSON.stringify({
                    order_id: order.id,
                    order_number: order.order_number,
                    invoice_id: invoice.id,
                  }),
                ]
              );

              await client.query('COMMIT');
              console.log(`Subscription order ${order.order_number} created for subscription ${subscription.id}`);

              // Add customer to Klaviyo list if not already subscribed (after commit)
              const customerResult = await pool.query(
                'SELECT email, name FROM customers WHERE id = $1',
                [subscription.customer_id]
              );

              // Get store slug for Klaviyo
              const storeInfoResult = await pool.query(
                'SELECT slug FROM stores WHERE id = $1',
                [subscription.store_id]
              );

              if (customerResult.rows.length > 0 && storeInfoResult.rows.length > 0) {
                const customer = customerResult.rows[0];
                const storeInfo = storeInfoResult.rows[0];
                const nameParts = customer.name ? customer.name.split(' ') : [];
                const firstName = nameParts[0] || '';
                const lastName = nameParts.slice(1).join(' ') || '';

                // Push to ShipStation (Subscription Renewal)
                if (storeInfo.slug === 'bubblo') {
                  try {
                    // Fetch order items with variant info for ShipStation
                    const orderItemsResult = await pool.query(
                      `SELECT 
                        oi.quantity, 
                        oi.price_at_purchase, 
                        p.name as product_name,
                        COALESCE(
                          string_agg(vov.display_value, ', ' ORDER BY vo.display_name) FILTER (WHERE vov.display_value IS NOT NULL),
                          ''
                        ) as variant_options
                       FROM order_items oi
                       JOIN products p ON oi.product_id = p.id
                       LEFT JOIN product_variants pv ON oi.product_variant_id = pv.id
                       LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
                       LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
                       LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
                       WHERE oi.order_id = $1
                       GROUP BY oi.id, oi.quantity, oi.price_at_purchase, p.name`,
                      [order.id]
                    );

                    const itemsForShipStation = orderItemsResult.rows.map((item: any) => {
                      // Generate SKU from product name and variant
                      let sku = item.product_name.replace(/\s+/g, '-').toUpperCase();
                      if (item.variant_options && item.variant_options.trim() !== '') {
                        sku += `-${item.variant_options.replace(/\s+/g, '-').toUpperCase()}`;
                      }

                      return {
                        sku,
                        name: item.variant_options && item.variant_options.trim() !== ''
                          ? `${item.product_name} (${item.variant_options})`
                          : item.product_name,
                        quantity: item.quantity,
                        price: parseFloat(item.price_at_purchase.toString()),
                      };
                    });

                    // Parse shipping address if needed (it might be an object here already from line 1110)
                    // The formatOrderForShipStation expects object with standard fields

                    console.log('DEBUG - ShipStation items (Subscription Renewal):', JSON.stringify(itemsForShipStation, null, 2));

                    const shipStationOrder = formatOrderForShipStation(
                      order.order_number,
                      customer.email,
                      shippingAddress,
                      itemsForShipStation,
                      (invoice.amount_paid || 0) / 100,
                      0 // Assuming free shipping for subscriptions or it's included in total? 
                      // Note: invoice.amount_paid usually includes shipping.
                      // We might need to extract shipping from invoice lines if separated.
                      // For now 0 is safe as total is what matters for value.
                    );

                    console.log('DEBUG - ShipStation order payload (Subscription Renewal):', JSON.stringify(shipStationOrder, null, 2));

                    await createShipStationOrder(shipStationOrder);
                    console.log(`Subscription Renewal Order ${order.order_number} pushed to ShipStation`);

                  } catch (shipStationError) {
                    console.error('Failed to push subscription renewal order to ShipStation:', shipStationError);
                  }
                }

                try {
                  await ensureSubscribedToList(
                    customer.email,
                    storeInfo.slug as 'bubblo' | 'fonzo',
                    {
                      first_name: firstName,
                      last_name: lastName,
                      properties: {
                        store_id: subscription.store_id,
                        subscription_id: subscription.id,
                      },
                    }
                  );
                } catch (error) {
                  console.error(`Failed to add customer to Klaviyo (${storeInfo.slug}):`, error);
                }
              }

            } catch (error) {
              await client.query('ROLLBACK');
              console.error('Error processing subscription invoice:', error);
              throw error;
            } finally {
              client.release();
            }
          } else {
            console.log(`Subscription not found for Stripe subscription ID: ${subscriptionId}`);
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as any;

        // Update subscription status to past_due if it's a subscription invoice
        if (invoice.subscription) {
          const subscriptionId = typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription.id;

          await pool.query(
            `UPDATE subscriptions 
             SET status = 'past_due',
                 updated_at = CURRENT_TIMESTAMP
             WHERE stripe_subscription_id = $1`,
            [subscriptionId]
          );

          // Add to subscription history
          const subResult = await pool.query(
            'SELECT id FROM subscriptions WHERE stripe_subscription_id = $1',
            [subscriptionId]
          );

          if (subResult.rows.length > 0) {
            await pool.query(
              `INSERT INTO subscription_history (subscription_id, event_type, event_data)
               VALUES ($1, $2, $3)`,
              [
                subResult.rows[0].id,
                'payment_failed',
                JSON.stringify({ invoice_id: invoice.id }),
              ]
            );
          }
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

