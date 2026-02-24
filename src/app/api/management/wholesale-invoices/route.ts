import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET - List all invoices (admin)
export async function GET(request: NextRequest) {
    try {
        const result = await pool.query(
            `SELECT i.*, c.name as customer_name, c.email as customer_email, q.quote_number
       FROM wholesale_invoices i
       JOIN customers c ON i.customer_id = c.id
       LEFT JOIN wholesale_quotes q ON i.quote_id = q.id
       ORDER BY i.created_at DESC`
        );

        return NextResponse.json(result.rows);
    } catch (error) {
        console.error('Error fetching invoices:', error);
        return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
    }
}
