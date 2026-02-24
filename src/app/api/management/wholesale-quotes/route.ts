import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

// GET - List all wholesale quotes (admin)
export async function GET(request: NextRequest) {
    try {
        const result = await pool.query(
            `SELECT q.*, c.name as customer_name, c.email as customer_email,
        (SELECT COUNT(*) FROM wholesale_quote_items WHERE quote_id = q.id) as item_count
       FROM wholesale_quotes q
       JOIN customers c ON q.customer_id = c.id
       ORDER BY q.created_at DESC`
        );

        return NextResponse.json(result.rows);
    } catch (error) {
        console.error('Error fetching quotes:', error);
        return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
    }
}
