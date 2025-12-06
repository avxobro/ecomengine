import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { generateOrderNumber } from '@/lib/order-utils';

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

    const { store_id, customer_id, items, shipping_address, total_amount } = await request.json();

    if (!store_id || !customer_id || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify customer matches authenticated user
    if (customer_id !== customer.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Start transaction
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Save shipping address to customer's profile for future use
      await client.query(
        `UPDATE customers 
         SET default_shipping_address = $1, default_billing_address = $2
         WHERE id = $3`,
        [JSON.stringify(shipping_address), JSON.stringify(shipping_address), customer_id]
      );

      // Generate sequential order number (e.g., ORD: 1)
      const order_number = await generateOrderNumber();

      // Create order with shipping address (snapshot for this order)
      const orderResult = await client.query(
        `INSERT INTO orders (store_id, customer_id, order_number, status, total_amount, shipping_address, billing_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, order_number`,
        [store_id, customer_id, order_number, 'pending', total_amount, JSON.stringify(shipping_address), JSON.stringify(shipping_address)]
      );

      const order = orderResult.rows[0];

      // Create order items and update inventory
      for (const item of items) {
        // Insert order item (include variant_id if available)
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_variant_id, quantity, price_at_purchase)
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.product_id, item.product_variant_id || null, item.quantity, item.price]
        );

        // Update inventory - increase reserved quantity
        // Only update if product_variant_id is present (variant-based inventory)
        if (item.product_variant_id) {
          await client.query(
            `UPDATE inventory 
             SET reserved = reserved + $1
             WHERE product_variant_id = $2`,
            [item.quantity, item.product_variant_id]
          );
        }
      }

      // Create payment record (mock - not actually processed)
      await client.query(
        `INSERT INTO payments (order_id, amount, status)
         VALUES ($1, $2, $3)`,
        [order.id, total_amount, 'pending']
      );

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        order_number: order.order_number,
        order_id: order.id,
      }, { status: 201 });

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}

