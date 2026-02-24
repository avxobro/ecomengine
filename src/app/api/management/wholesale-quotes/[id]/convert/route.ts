import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// POST - Convert an accepted quote to an invoice
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { due_date, notes } = body;

        // Get the quote
        const quoteResult = await pool.query(
            'SELECT * FROM wholesale_quotes WHERE id = $1',
            [id]
        );

        if (quoteResult.rows.length === 0) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        const quote = quoteResult.rows[0];

        if (quote.status !== 'accepted') {
            return NextResponse.json({ error: 'Only accepted quotes can be converted to invoices' }, { status: 400 });
        }

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Generate invoice number
            const countResult = await client.query('SELECT COUNT(*) FROM wholesale_invoices');
            const invoiceNumber = `WI-${String(parseInt(countResult.rows[0].count) + 1).padStart(5, '0')}`;

            // Create invoice
            const invoiceResult = await client.query(
                `INSERT INTO wholesale_invoices (
          invoice_number, quote_id, customer_id, store_id, status,
          subtotal, shipping_amount, vat_amount, total_amount,
          due_date, notes, shipping_address
        ) VALUES ($1, $2, $3, $4, 'unpaid', $5, $6, $7, $8, $9, $10, $11)
        RETURNING *`,
                [
                    invoiceNumber, quote.id, quote.customer_id, quote.store_id,
                    quote.subtotal, quote.shipping_amount, quote.vat_amount, quote.total_amount,
                    due_date || null, notes || null, quote.shipping_address
                ]
            );

            // Update quote status to converted
            await client.query(
                'UPDATE wholesale_quotes SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
                ['converted', id]
            );

            await client.query('COMMIT');

            return NextResponse.json({
                invoice: invoiceResult.rows[0],
                message: 'Invoice created successfully'
            }, { status: 201 });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error converting quote:', error);
        return NextResponse.json({ error: 'Failed to convert quote to invoice' }, { status: 500 });
    }
}
