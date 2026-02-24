import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET - List customer's invoices
export async function GET(request: NextRequest) {
    try {
        const token = await getCustomerCookie();
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const payload = await verifyToken(token);
        if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        const result = await pool.query(
            `SELECT i.*, q.quote_number
       FROM wholesale_invoices i
       LEFT JOIN wholesale_quotes q ON i.quote_id = q.id
       WHERE i.customer_id = $1
       ORDER BY i.created_at DESC`,
            [payload.id]
        );

        return NextResponse.json(result.rows);
    } catch (error) {
        console.error('Error fetching invoices:', error);
        return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
    }
}
