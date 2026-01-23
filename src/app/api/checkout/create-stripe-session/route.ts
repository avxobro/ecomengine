import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { formatAmountForStripe } from '@/lib/stripe';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { calculateOrderVAT } from '@/lib/vat';
import { calculateShippingCost, SHIPPING_CONFIG } from '@/lib/shipping-config';
import Stripe from 'stripe';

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

    const { store_id, items, shipping_address, success_url, cancel_url } = await request.json();

    if (!store_id || !items || items.length === 0 || !success_url || !cancel_url) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify customer matches authenticated user
    if (shipping_address?.customer_id && shipping_address.customer_id !== customer.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch store details including VAT settings
    const storeResult = await pool.query(
      'SELECT name, slug, domain, vat_rate, vat_registered FROM stores WHERE id = $1 AND is_active = true',
      [store_id]
    );

    if (storeResult.rows.length === 0) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    const store = storeResult.rows[0];

    // Get the original domain from request headers (for custom domain detection)
    const forwardedHost = request.headers.get('x-forwarded-host');
    const host = request.headers.get('host');
    const originalHostname = (forwardedHost || host || '').split(':')[0].toLowerCase();
    
    // Determine if this is a custom domain request
    const domainToStore: Record<string, string> = {
      'drinkbubblo.com': 'bubblo',
      'www.drinkbubblo.com': 'bubblo',
      'drinkfonzo.com': 'fonzo',
      'www.drinkfonzo.com': 'fonzo',
    };
    
    const isCustomDomain = domainToStore[originalHostname] === store.slug;
    const originalDomain = isCustomDomain ? originalHostname : null;

    // Use Railway domain for callbacks (webhook will handle routing)
    const railwayDomain = process.env.RAILWAY_PUBLIC_DOMAIN || 'ecomengine-production.up.railway.app';
    const baseUrl = `https://${railwayDomain}`;

    // Fetch product details for line items
    const productIds = items.map((item: any) => item.product_id);
    const productsResult = await pool.query(
      `SELECT id, name, price, slug FROM products WHERE id = ANY($1::uuid[])`,
      [productIds]
    );

    const productsMap = new Map(
      productsResult.rows.map((p: any) => [p.id, p])
    );

    // Fetch variant options for items that have product_variant_id
    const variantIds = items
      .filter((item: any) => item.product_variant_id)
      .map((item: any) => item.product_variant_id);
    
    let variantsMap = new Map();
    if (variantIds.length > 0) {
      const variantsResult = await pool.query(
        `SELECT 
          pv.id,
          COALESCE(
            string_agg(vov.display_value, ', ' ORDER BY vo.display_name) FILTER (WHERE vov.display_value IS NOT NULL),
            ''
          ) as variant_options
        FROM product_variants pv
        LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
        LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
        LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
        WHERE pv.id = ANY($1::uuid[])
        GROUP BY pv.id`,
        [variantIds]
      );
      
      variantsMap = new Map(
        variantsResult.rows.map((v: any) => [v.id, v.variant_options || ''])
      );
    }

    // Build Stripe line items
    const lineItems = items.map((item: any) => {
      const product = productsMap.get(item.product_id);
      if (!product) {
        throw new Error(`Product ${item.product_id} not found`);
      }

      // Get variant options from item or fetch from database
      let variantOptions = item.variant_options;
      if (!variantOptions && item.product_variant_id) {
        variantOptions = variantsMap.get(item.product_variant_id) || '';
      }

      // Build product name with variant options
      let productName = product.name;
      if (variantOptions && variantOptions.trim() !== '') {
        productName = `${product.name} (${variantOptions})`;
      }

      // Calculate VAT-inclusive price
      // Prices from cart are ex VAT, need to add VAT for Stripe
      const vatRate = parseFloat(store.vat_rate?.toString() || '0');
      const priceExVat = item.price;
      const priceIncVat = priceExVat * (1 + vatRate);

      // DEBUG: Log the price calculation
      console.log('DEBUG - Stripe line item:', {
        productName,
        itemPriceRaw: item.price,
        itemPriceType: typeof item.price,
        priceExVat,
        vatRate,
        vatRateType: typeof vatRate,
        priceIncVat,
        unitAmountBeforeFormat: priceIncVat,
        unitAmountAfterFormat: formatAmountForStripe(priceIncVat),
        expectedPence: Math.round(priceIncVat * 100),
      });

      return {
        price_data: {
          currency: 'gbp',
          product_data: {
            name: productName,
            metadata: {
              product_id: product.id,
              product_variant_id: item.product_variant_id || '', // Include variant_id if present
              variant_options: variantOptions || '', // Include variant options
              store_id: store_id,
            },
          },
          unit_amount: formatAmountForStripe(priceIncVat), // VAT-inclusive price
        },
        quantity: item.quantity,
      };
    });

    // Override success/cancel URLs to use Railway domain with redirect handler
    // This ensures webhooks work correctly and we can route back to the correct custom domain
    const redirectSuccessUrl = `${baseUrl}/api/checkout/redirect?session_id={CHECKOUT_SESSION_ID}&type=success`;
    const redirectCancelUrl = `${baseUrl}/api/checkout/redirect?session_id={CHECKOUT_SESSION_ID}&type=cancel`;

    // Calculate shipping cost
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
    const shippingCost = calculateShippingCost(subtotal, 'standard');

    // Calculate VAT breakdown
    const vatBreakdown = calculateOrderVAT(
      items.map((item: any) => ({ price: item.price, quantity: item.quantity })),
      shippingCost,
      store.vat_rate || 0
    );

    // Prepare shipping options (VAT-inclusive pricing)
    const shippingOptions: Stripe.Checkout.SessionCreateParams.ShippingOption[] = [
      {
        shipping_rate_data: {
          type: 'fixed_amount',
          fixed_amount: {
            amount: Math.round((shippingCost + vatBreakdown.shippingVat) * 100), // VAT-inclusive amount in pence
            currency: 'gbp',
          },
          display_name: shippingCost === 0 ? 'Free Delivery' : 'Standard Delivery',
          delivery_estimate: {
            minimum: {
              unit: 'business_day' as const,
              value: 3,
            },
            maximum: {
              unit: 'business_day' as const,
              value: 5,
            },
          },
        },
      },
    ];

    // Prepare shipping address collection
    // Note: Stripe doesn't support prefill in shipping_address_collection
    // The address will be collected by Stripe and available in the session
    const shippingAddressCollection: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection = {
      allowed_countries: ['GB' as const], // UK only for now
    };

    // Create Stripe Checkout Session
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: redirectSuccessUrl,
      cancel_url: redirectCancelUrl,
      customer_email: customer.email,
      metadata: {
        store_id: store_id,
        customer_id: customer.id,
        shipping_address: JSON.stringify(shipping_address),
        original_domain: originalDomain || '', // Store original domain for redirect
        store_slug: store.slug, // Store slug for fallback routing
        vat_rate: store.vat_rate || 0, // Store VAT rate for order processing
        vat_registered: store.vat_registered || false, // Store VAT registration status
      },
      shipping_address_collection: shippingAddressCollection,
      shipping_options: shippingOptions,
      phone_number_collection: {
        enabled: true, // Collect phone number for delivery
      },
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    }, { status: 200 });

  } catch (error: any) {
    console.error('Create Stripe session error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

