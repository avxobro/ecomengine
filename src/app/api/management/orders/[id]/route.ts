import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { sendOrderStatusEmail } from '@/lib/emails/send-order-status-email';

// PUT update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { status, tracking_number, tracking_url, refund_amount, refund_reason } = await request.json();

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    // Get current order status before update
    const currentOrder = await pool.query(
      'SELECT status FROM orders WHERE id = $1',
      [id]
    );

    if (currentOrder.rows.length === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const oldStatus = currentOrder.rows[0].status;

    // Update order status
    const result = await pool.query(
      `UPDATE orders 
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    // Send email notification if status changed
    if (oldStatus !== status) {
      // Send email asynchronously (don't wait for it)
      sendOrderStatusEmail({
        orderId: id,
        newStatus: status,
        trackingNumber: tracking_number,
        trackingUrl: tracking_url,
        refundAmount: refund_amount,
        refundReason: refund_reason,
      }).catch(err => {
        console.error('Failed to send order status email:', err);
      });
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Update order error:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}

// GET single order with details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get order with customer, store, and charity info
    const orderResult = await pool.query(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        s.name as store_name,
        cd.name as charity_name,
        cd.percentage as charity_percentage
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      LEFT JOIN stores s ON o.store_id = s.id
      LEFT JOIN charity_donations cd ON o.charity_donation_id = cd.id
      WHERE o.id = $1
    `, [id]);

    if (orderResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Get order items with product details
    const itemsResult = await pool.query(`
      SELECT 
        oi.*,
        p.name as product_name,
        p.slug as product_slug
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [id]);

    // Get payment info
    const paymentResult = await pool.query(
      'SELECT * FROM payments WHERE order_id = $1',
      [id]
    );

    return NextResponse.json({
      order: orderResult.rows[0],
      items: itemsResult.rows,
      payment: paymentResult.rows[0] || null,
    });
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

