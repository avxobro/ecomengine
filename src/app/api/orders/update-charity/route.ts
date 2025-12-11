import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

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

    const { order_id, charity_donation_id, store_id } = await request.json();

    if (!order_id || !charity_donation_id || !store_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify the order belongs to the authenticated customer
    const orderCheck = await pool.query(
      'SELECT id, subtotal_amount FROM orders WHERE id = $1 AND customer_id = $2 AND store_id = $3',
      [order_id, customer.id, store_id]
    );

    if (orderCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const order = orderCheck.rows[0];
    const subtotalAmount = parseFloat(order.subtotal_amount);

    // Get charity details to calculate donation amount
    const charityResult = await pool.query(
      'SELECT percentage FROM charity_donations WHERE id = $1 AND (store_id = $2 OR store_id IS NULL) AND is_active = true',
      [charity_donation_id, store_id]
    );

    if (charityResult.rows.length === 0) {
      return NextResponse.json({ error: 'Charity not found or inactive' }, { status: 404 });
    }

    const charity = charityResult.rows[0];
    const donationAmount = (subtotalAmount * charity.percentage) / 100;

    // Update the order with charity information
    const updateResult = await pool.query(
      `UPDATE orders 
       SET charity_donation_id = $1, charity_donation_amount = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING id, charity_donation_amount`,
      [charity_donation_id, donationAmount, order_id]
    );

    if (updateResult.rows.length === 0) {
      return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      donation_amount: donationAmount.toFixed(2),
      message: 'Charity donation processed successfully'
    });

  } catch (error) {
    console.error('Error processing charity donation:', error);
    return NextResponse.json(
      { error: 'Failed to process charity donation' },
      { status: 500 }
    );
  }
}