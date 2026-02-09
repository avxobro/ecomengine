import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const storeSlug = searchParams.get('store');
  const excludeIdsParam = searchParams.get('exclude');
  const limit = parseInt(searchParams.get('limit') || '3', 10);

  if (!storeSlug) {
    return NextResponse.json({ error: 'Store slug is required' }, { status: 400 });
  }

  try {
    const excludeIds = excludeIdsParam ? excludeIdsParam.split(',').filter(id => id.trim() !== '') : [];

    // Query to get random products from the same store, excluding specific IDs
    // We use RANDOM() to get different products each time
    let query = `
      SELECT p.id, p.name, p.slug, p.price, 
             (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
      FROM products p
      JOIN stores s ON p.store_id = s.id
      WHERE s.slug = $1
      AND (p.is_wholesale IS NULL OR p.is_wholesale = false)
    `;

    const params: any[] = [storeSlug];

    if (excludeIds.length > 0) {
      query += ` AND p.id != ALL($2::uuid[])`;
      params.push(excludeIds);
    }

    query += ` ORDER BY RANDOM() LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await pool.query(query, params);

    return NextResponse.json({ products: result.rows });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json({ error: 'Failed to fetch recommendations' }, { status: 500 });
  }
}
