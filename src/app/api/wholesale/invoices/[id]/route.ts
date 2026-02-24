import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET - Get single invoice with items from related quote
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

        const invoiceResult = await pool.query(
            `SELECT i.*, q.quote_number
       FROM wholesale_invoices i
       LEFT JOIN wholesale_quotes q ON i.quote_id = q.id
       WHERE i.id = $1 AND i.customer_id = $2`,
            [id, payload.id]
        );

        if (invoiceResult.rows.length === 0) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        const invoice = invoiceResult.rows[0];

        // Get items from the related quote
        let items: any[] = [];
        if (invoice.quote_id) {
            const itemsResult = await pool.query(
                `SELECT qi.*, p.name as product_name, p.slug as product_slug,
                (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as product_image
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
