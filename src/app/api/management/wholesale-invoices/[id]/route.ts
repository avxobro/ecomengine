import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET - Get single invoice (admin)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const invoiceResult = await pool.query(
            `SELECT i.*, c.name as customer_name, c.email as customer_email, q.quote_number
       FROM wholesale_invoices i
       JOIN customers c ON i.customer_id = c.id
       LEFT JOIN wholesale_quotes q ON i.quote_id = q.id
       WHERE i.id = $1`,
            [id]
        );

        if (invoiceResult.rows.length === 0) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Get items from related quote
        const invoice = invoiceResult.rows[0];
        let items: any[] = [];
        if (invoice.quote_id) {
            const itemsResult = await pool.query(
                `SELECT qi.*, p.name as product_name
         FROM wholesale_quote_items qi
         JOIN products p ON qi.product_id = p.id
         WHERE qi.quote_id = $1
         ORDER BY qi.created_at`,
                [invoice.quote_id]
            );
            items = itemsResult.rows;
        }

        return NextResponse.json({ ...invoice, items });
    } catch (error) {
        console.error('Error fetching invoice:', error);
        return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 });
    }
}

// PUT - Update invoice (admin - mark paid, etc.)
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { status, payment_method, payment_reference } = await request.json();

        const updates: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (status) {
            updates.push(`status = $${paramIndex++}`);
            values.push(status);
        }
        if (payment_method) {
            updates.push(`payment_method = $${paramIndex++}`);
            values.push(payment_method);
        }
        if (payment_reference) {
            updates.push(`payment_reference = $${paramIndex++}`);
            values.push(payment_reference);
        }
        if (status === 'paid') {
            updates.push(`paid_at = CURRENT_TIMESTAMP`);
        }
        updates.push('updated_at = CURRENT_TIMESTAMP');

        values.push(id);

        const result = await pool.query(
            `UPDATE wholesale_invoices SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
            values
        );

        return NextResponse.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating invoice:', error);
        return NextResponse.json({ error: 'Failed to update invoice' }, { status: 500 });
    }
}
