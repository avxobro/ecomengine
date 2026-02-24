import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET - Get single quote with items
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const token = await getCustomerCookie();
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const payload = await verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const quoteResult = await pool.query(
            'SELECT * FROM wholesale_quotes WHERE id = $1 AND customer_id = $2',
            [id, payload.id]
        );

        if (quoteResult.rows.length === 0) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        const itemsResult = await pool.query(
            `SELECT qi.*, p.name as product_name, p.slug as product_slug,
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

// PUT - Accept or reject a quote
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const token = await getCustomerCookie();
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const payload = await verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const { action } = await request.json();

        if (!['accept', 'reject'].includes(action)) {
            return NextResponse.json({ error: 'Invalid action. Use "accept" or "reject".' }, { status: 400 });
        }

        // Verify quote belongs to customer and is in 'quoted' status
        const quoteResult = await pool.query(
            'SELECT * FROM wholesale_quotes WHERE id = $1 AND customer_id = $2',
            [id, payload.id]
        );

        if (quoteResult.rows.length === 0) {
            return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
        }

        const quote = quoteResult.rows[0];

        if (quote.status !== 'quoted') {
            return NextResponse.json({ error: `Cannot ${action} a quote with status "${quote.status}"` }, { status: 400 });
        }

        // Check if expired
        if (quote.valid_until && new Date(quote.valid_until) < new Date()) {
            await pool.query(
                'UPDATE wholesale_quotes SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
                ['expired', id]
            );
            return NextResponse.json({ error: 'This quote has expired' }, { status: 400 });
        }

        const newStatus = action === 'accept' ? 'accepted' : 'rejected';

        const updateResult = await pool.query(
            'UPDATE wholesale_quotes SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [newStatus, id]
        );

        return NextResponse.json({ quote: updateResult.rows[0], message: `Quote ${newStatus}` });
    } catch (error) {
        console.error('Error updating quote:', error);
        return NextResponse.json({ error: 'Failed to update quote' }, { status: 500 });
    }
}
