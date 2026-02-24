import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET - List customer's quotes
export async function GET(request: NextRequest) {
    try {
        const token = await getCustomerCookie();
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const payload = await verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const result = await pool.query(
            `SELECT q.*, 
        (SELECT COUNT(*) FROM wholesale_quote_items WHERE quote_id = q.id) as item_count
       FROM wholesale_quotes q
       WHERE q.customer_id = $1
       ORDER BY q.created_at DESC`,
            [payload.id]
        );

        return NextResponse.json(result.rows);
    } catch (error) {
        console.error('Error fetching quotes:', error);
        return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
    }
}

// POST - Create a new quote request
export async function POST(request: NextRequest) {
    try {
        const token = await getCustomerCookie();
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const payload = await verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { items, notes, store_id, shipping_address } = await request.json();

        if (!items || items.length === 0) {
            return NextResponse.json({ error: 'At least one item is required' }, { status: 400 });
        }

        if (!store_id) {
            return NextResponse.json({ error: 'Store ID is required' }, { status: 400 });
        }

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            // Generate quote number
            const countResult = await client.query('SELECT COUNT(*) FROM wholesale_quotes');
            const quoteNumber = `WQ-${String(parseInt(countResult.rows[0].count) + 1).padStart(5, '0')}`;

            // Create quote
            const quoteResult = await client.query(
                `INSERT INTO wholesale_quotes (quote_number, customer_id, store_id, status, notes, shipping_address)
         VALUES ($1, $2, $3, 'requested', $4, $5)
         RETURNING *`,
                [quoteNumber, payload.id, store_id, notes || null, shipping_address ? JSON.stringify(shipping_address) : null]
            );

            const quote = quoteResult.rows[0];

            // Insert quote items
            for (const item of items) {
                await client.query(
                    `INSERT INTO wholesale_quote_items (quote_id, product_id, product_variant_id, quantity, notes)
           VALUES ($1, $2, $3, $4, $5)`,
                    [quote.id, item.product_id, item.product_variant_id || null, item.quantity, item.notes || null]
                );
            }

            await client.query('COMMIT');

            return NextResponse.json({ quote, message: 'Quote request submitted successfully' }, { status: 201 });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    } catch (error) {
        console.error('Error creating quote:', error);
        return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
    }
}
