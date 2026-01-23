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
  try {
    const body = await request.json();
    
    console.log('ShipStation webhook received:', body);

    // ShipStation sends resource_url and resource_type
    const { resource_url, resource_type } = body;

    if (!resource_url) {
      return NextResponse.json(
        { error: 'No resource_url provided' },
        { status: 400 }
      );
    }

    // Handle SHIP_NOTIFY event (order shipped)
    if (resource_type === 'SHIP_NOTIFY') {
      // Fetch full shipment details from resource_url
      const shipmentData = await fetchShipmentDetails(resource_url);
      
      console.log('Shipment data:', shipmentData);

      const { orderNumber, trackingNumber, carrierCode, shipDate } = shipmentData;

      if (!orderNumber) {
        return NextResponse.json(
          { error: 'No orderNumber in shipment data' },
          { status: 400 }
        );
      }

      // Update order in database
      const client = await pool.connect();
      try {
        await client.query('BEGIN');

        // Update order status and tracking info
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
          throw new Error(`Order ${orderNumber} not found`);
        }

        const order = orderResult.rows[0];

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

        // Send shipping confirmation email
        if (customerResult.rows.length > 0 && storeResult.rows.length > 0) {
          const customer = customerResult.rows[0];
          const store = storeResult.rows[0];
          const brand = store.slug === 'bubblo' ? 'bubblo' : 'fonzo';

          try {
            // Get tracking URL based on carrier
            let trackingUrl = '';
            if (carrierCode === 'apicode-dpd-local' || carrierCode === 'dpd') {
              trackingUrl = `https://www.dpd.co.uk/apps/tracking/?reference=${trackingNumber}`;
            } else if (carrierCode === 'royal_mail' || carrierCode === 'apicode-royal-mail') {
              trackingUrl = `https://www.royalmail.com/track-your-item#/tracking-results/${trackingNumber}`;
            }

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

            console.log(`Shipping confirmation email sent to ${customer.email} for order ${orderNumber}`);
          } catch (emailError) {
            console.error('Failed to send shipping confirmation email:', emailError);
          }
        }

        console.log(`Order ${orderNumber} marked as shipped with tracking ${trackingNumber}`);

      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });

  } catch (error: any) {
    console.error('ShipStation webhook error:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
