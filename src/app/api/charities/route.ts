import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const storeSlug = searchParams.get('store');

    if (!storeSlug) {
      return NextResponse.json({ error: 'Store parameter required' }, { status: 400 });
    }

    // Get store ID from slug
    const storeResult = await pool.query(
      'SELECT id FROM stores WHERE slug = $1 AND is_active = true',
      [storeSlug]
    );

    if (storeResult.rows.length === 0) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 });
    }

    const storeId = storeResult.rows[0].id;

    // Fetch active charities for this store (including "all stores" charities)
    const result = await pool.query(
      `SELECT id, name, description, percentage, charity_number, website_url, logo_url
       FROM charity_donations 
       WHERE (store_id = $1 OR store_id IS NULL) AND is_active = true
       ORDER BY display_order ASC, name ASC
       LIMIT 2`,
      [storeId]
    );

    return NextResponse.json({ charities: result.rows });
  } catch (error) {
    console.error('Error fetching charities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch charities' },
      { status: 500 }
    );
  }
}