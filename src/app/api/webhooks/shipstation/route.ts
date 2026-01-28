import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { fetchShipmentDetails } from '@/lib/shipstation';
import { sendEmail } from '@/lib/emails/email-client';

/**
 * ShipStation Webhook Handler
 * 
 * Handles SHIP_NOTIFY events when orders are shipped
 * ShipStation sends a resource_url that we need to fetch for full details
 */
export async function POST(request: NextRequest) {
  console.log('--- SHIPSTATION WEBHOOK STARTED ---');
  console.log('Method:', request.method);
  console.log('URL:', request.url);

  try {
    // Log headers to check for authentication or specific ShipStation headers
    const headers = Object.fromEntries(request.headers.entries());
    console.log('Headers:', JSON.stringify(headers, null, 2));

    const body = await request.json();
    console.log('Webhook Body:', JSON.stringify(body, null, 2));

    // ShipStation sends resource_url and resource_type
    const { resource_url, resource_type } = body;

    console.log('Resource Type:', resource_type);
    console.log('Resource URL:', resource_url);

    if (!resource_url) {
      console.warn('❌ Missing resource_url in webhook body');
      return NextResponse.json(
        { error: 'No resource_url provided' },
        { status: 400 }
      );
    }

    // Handle SHIP_NOTIFY event (order shipped)
    if (resource_type === 'SHIP_NOTIFY') {
      console.log('Processing SHIP_NOTIFY event...');

      // Fetch full shipment details from resource_url
      console.log(`Fetching shipment details from: ${resource_url}`);
      const shipmentData = await fetchShipmentDetails(resource_url);

      console.log('Shipment data received:', JSON.stringify(shipmentData, null, 2));

      const { orderNumber, trackingNumber, carrierCode, shipDate } = shipmentData;

      console.log(`Extracted Data - Order: ${orderNumber}, Tracking: ${trackingNumber}, Carrier: ${carrierCode}`);

      if (!orderNumber) {
        console.error('❌ No orderNumber found in shipment data');
        return NextResponse.json(
          { error: 'No orderNumber in shipment data' },
          { status: 400 }
        );
      }

      // Update order in database
      const client = await pool.connect();
      try {
        console.log(`Starting DB transaction for order ${orderNumber}...`);
        await client.query('BEGIN');

        // Update order status and tracking info
        console.log(`Executing UPDATE query for order ${orderNumber}`);
        const orderResult = await client.query(
          `UPDATE orders 
           SET status = 'shipped',
               tracking_number = $1,
               carrier_code = $2,
               shipped_at = $3,
               updated_at = CURRENT_TIMESTAMP
           WHERE order_number = $4
           RETURNING id, customer_id, store_id, order_number, total_amount`,
          [trackingNumber, carrierCode, shipDate ? new Date(shipDate) : new Date(), orderNumber]
        );

        if (orderResult.rows.length === 0) {
          console.error(`❌ Order ${orderNumber} not found in database! Rolling back.`);
          throw new Error(`Order ${orderNumber} not found`);
        }

        const order = orderResult.rows[0];
        console.log('Order updated:', order.id);

        // Get customer and store info for email
        const customerResult = await client.query(
          'SELECT email, name FROM customers WHERE id = $1',
          [order.customer_id]
        );

        const storeResult = await client.query(
          'SELECT slug, name FROM stores WHERE id = $1',
          [order.store_id]
        );

        await client.query('COMMIT');
        console.log('Transaction COMMITTED.');

        // Send shipping confirmation email
        if (customerResult.rows.length > 0 && storeResult.rows.length > 0) {
          const customer = customerResult.rows[0];
          const store = storeResult.rows[0];
          const brand = store.slug === 'bubblo' ? 'bubblo' : 'fonzo';

          console.log(`Preparing to send email to ${customer.email} (${brand})`);

          try {
            // Get tracking URL based on carrier
            let trackingUrl = '';
            if (carrierCode === 'apicode-dpd-local' || carrierCode === 'dpd') {
              trackingUrl = `https://track.dpdlocal.co.uk/search?reference==${trackingNumber}`;
            } else if (carrierCode === 'royal_mail' || carrierCode === 'apicode-royal-mail') {
              trackingUrl = `https://www.royalmail.com/track-your-item#/tracking-results/${trackingNumber}`;
            }
            console.log(`Generated tracking URL: ${trackingUrl}`);

            await sendEmail({
              to: customer.email,
              subject: `Your order ${orderNumber} has been shipped!`,
              brand: brand,
              template: 'order-shipped',
              data: {
                customer_name: customer.name,
                order_number: orderNumber,
                tracking_number: trackingNumber,
                tracking_url: trackingUrl,
                carrier: carrierCode,
                ship_date: shipDate ? new Date(shipDate).toLocaleDateString('en-GB') : new Date().toLocaleDateString('en-GB'),
              },
            });

            console.log(`✅ Shipping confirmation email sent to ${customer.email}`);
          } catch (emailError) {
            console.error('❌ Failed to send shipping confirmation email:', emailError);
          }
        } else {
          console.warn('Could not find customer or store to send email');
        }

        console.log(`✅ Order ${orderNumber} fully processed.`);

      } catch (error) {
        console.error('❌ DB Transaction error:', error);
        await client.query('ROLLBACK');
        console.log('Transaction ROLLED BACK.');
        throw error;
      } finally {
        client.release();
      }
    } else {
      console.log('Event type is not SHIP_NOTIFY, ignoring.');
    }

    console.log('--- SHIPSTATION WEBHOOK FINISHED ---');
    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error: any) {
    console.error('❌ ShipStation global webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
