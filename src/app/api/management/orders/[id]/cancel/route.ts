import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { stripe } from '@/lib/stripe';

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const token = await getAdminCookie();

        if (!token || !(await verifyToken(token))) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;
        const { restock = true, refund = true } = await request.json();

        const client = await pool.connect();

        try {
            await client.query('BEGIN');

            // 1. Get Order and Items
            const orderRes = await client.query(
                `SELECT o.*, p.stripe_payment_id, p.total_amount 
         FROM orders o
         LEFT JOIN payments p ON o.id = p.order_id 
         WHERE o.id = $1`,
                [id]
            );

            if (orderRes.rows.length === 0) {
                throw new Error('Order not found');
            }
            const order = orderRes.rows[0];

            if (order.status === 'cancelled') {
                throw new Error('Order is already cancelled');
            }

            // 2. Restock Inventory
            if (restock) {
                const itemsRes = await client.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [id]);
                for (const item of itemsRes.rows) {
                    await client.query(
                        'UPDATE products SET stock_quantity = stock_quantity + $1 WHERE id = $2',
                        [item.quantity, item.product_id]
                    );
                }
            }

            // 3. Update Order Status
            await client.query(
                "UPDATE orders SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = $1",
                [id]
            );

            // 4. Refund Payment (if verified Stripe ID exists)
            let refundResult = null;
            if (refund && order.stripe_payment_id) {
                // We do this AFTER database updates to ensure DB is consistent, 
                // but inside try/catch to catch Stripe errors.
                // Note: If Stripe fails, we currently rollback the DB cancel. 
                // This is safer than cancelling but failing to refund.
                refundResult = await stripe.refunds.create({
                    payment_intent: order.stripe_payment_id,
                    reason: 'requested_by_customer', // Default for cancellation
                });

                // Update payment status
                await client.query(
                    "UPDATE payments SET status = 'refunded' WHERE order_id = $1",
                    [id]
                );
            }

            await client.query('COMMIT');

            return NextResponse.json({ success: true, refund: refundResult });

        } catch (e: any) {
            await client.query('ROLLBACK');
            throw e;
        } finally {
            client.release();
        }

    } catch (error: any) {
        console.error('Cancel error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to cancel order' },
            { status: 500 }
        );
    }
}
