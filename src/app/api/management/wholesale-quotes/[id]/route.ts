import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET - Get single quote with items (admin)
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const quoteResult = await pool.query(
            `SELECT q.*, c.name as customer_name, c.email as customer_email
       FROM wholesale_quotes q
       JOIN customers c ON q.customer_id = c.id
       WHERE q.id = $1`,
            [id]
        );

        if (quoteResult.rows.length === 0) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        const itemsResult = await pool.query(
            `SELECT qi.*, p.name as product_name,
              (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as product_image
       FROM wholesale_quote_items qi
       JOIN products p ON qi.product_id = p.id
       WHERE qi.quote_id = $1
       ORDER BY qi.created_at`,
            [id]
        );

        return NextResponse.json({
            ...quoteResult.rows[0],
            items: itemsResult.rows
        });
    } catch (error) {
        console.error('Error fetching quote:', error);
        return NextResponse.json({ error: 'Failed to fetch quote' }, { status: 500 });
    }
}

// PUT - Update quote (admin sets pricing, changes status)
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { status, items, shipping_amount, vat_amount, valid_until, admin_notes } = body;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Update item pricing if provided
            if (items && items.length > 0) {
                for (const item of items) {
                    await client.query(
                        `UPDATE wholesale_quote_items 
             SET unit_price = $1, total_price = $2
             WHERE id = $3`,
                        [item.unit_price, item.unit_price * item.quantity, item.id]
                    );
                }
            }

            // Calculate subtotal from items
            const subtotalResult = await client.query(
                'SELECT COALESCE(SUM(total_price), 0) as subtotal FROM wholesale_quote_items WHERE quote_id = $1',
                [id]
            );
            const subtotal = parseFloat(subtotalResult.rows[0].subtotal);
            const shipping = parseFloat(shipping_amount || 0);
            const vat = parseFloat(vat_amount || 0);
            const total = subtotal + shipping + vat;

            // Update quote
            await client.query(
                `UPDATE wholesale_quotes 
         SET status = COALESCE($1, status),
             subtotal = $2,
             shipping_amount = $3,
             vat_amount = $4,
             total_amount = $5,
             valid_until = COALESCE($6, valid_until),
             admin_notes = COALESCE($7, admin_notes),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $8`,
                [status, subtotal, shipping, vat, total, valid_until || null, admin_notes || null, id]
            );

            await client.query('COMMIT');

            const updatedQuote = await pool.query('SELECT * FROM wholesale_quotes WHERE id = $1', [id]);
            return NextResponse.json(updatedQuote.rows[0]);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error updating quote:', error);
        return NextResponse.json({ error: 'Failed to update quote' }, { status: 500 });
    }
}
