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

    // Get random products, then return all their variants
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

    const productsResult = await pool.query(query, params);

    // Fetch all variants for these products
    const productIds = productsResult.rows.map((p: any) => p.id);
    let products = productsResult.rows;

    if (productIds.length > 0) {
      const variantsResult = await pool.query(`
        SELECT pv.id as variant_id, pv.product_id, pv.price as variant_price,
               (SELECT vov.value FROM product_variant_options pvo
                JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
                WHERE pvo.product_variant_id = pv.id LIMIT 1) as variant_options
        FROM product_variants pv
        WHERE pv.product_id = ANY($1::uuid[]) AND pv.is_active IS NOT FALSE
        ORDER BY pv.price ASC
      `, [productIds]);

      // Group variants by product
      const variantsByProduct: Record<string, any[]> = {};
      for (const v of variantsResult.rows) {
        if (!variantsByProduct[v.product_id]) variantsByProduct[v.product_id] = [];
        variantsByProduct[v.product_id].push(v);
      }

      products = productsResult.rows.map((p: any) => ({
        ...p,
        variants: variantsByProduct[p.id] || [],
      }));
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    return NextResponse.json({ error: 'Failed to fetch recommendations' }, { status: 500 });
  }
}
