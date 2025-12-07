import { NextResponse } from 'next/server';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Verify customer is authenticated
    const token = await getCustomerCookie();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customerAuth = await verifyToken(token);
    if (!customerAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify order belongs to customer
    const orderResult = await pool.query(
      'SELECT customer_id FROM orders WHERE id = $1',
      [id]
    );

    if (orderResult.rows.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (orderResult.rows[0].customer_id !== customerAuth.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch order items with product images
    const itemsResult = await pool.query(
      `SELECT 
        oi.*,
        p.name as product_name,
        p.slug as product_slug,
        (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
      ORDER BY oi.created_at`,
      [id]
    );

    const items = itemsResult.rows.map((row: any) => ({
      product_id: row.product_id,
      name: row.product_name,
      slug: row.product_slug,
      quantity: row.quantity,
      price_at_purchase: row.price_at_purchase,
      image_url: row.image_url,
    }));

    // Fetch shipping address
    const orderDetailsResult = await pool.query(
      'SELECT shipping_address FROM orders WHERE id = $1',
      [id]
    );

    return NextResponse.json({
      items,
      shipping_address: orderDetailsResult.rows[0]?.shipping_address || null,
    });
  } catch (error) {
    console.error('Error fetching order items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order items' },
      { status: 500 }
    );
  }
}








