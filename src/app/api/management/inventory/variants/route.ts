import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all product variants (for inventory management)
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(`
      SELECT 
        pv.id as variant_id,
        p.id as product_id,
        p.name as product_name,
        pv.sku as variant_sku,
        s.name as store_name,
        s.id as store_id,
        CASE WHEN i.id IS NOT NULL THEN true ELSE false END as has_inventory,
        string_agg(vo.display_name || ': ' || vov.display_value, ', ' ORDER BY vo.display_name) as variant_options
      FROM product_variants pv
      LEFT JOIN products p ON pv.product_id = p.id
      LEFT JOIN stores s ON p.store_id = s.id
      LEFT JOIN inventory i ON pv.id = i.product_variant_id
      LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
      LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
      LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
      WHERE pv.is_active = true
      GROUP BY pv.id, p.id, p.name, pv.sku, s.name, s.id, i.id
      ORDER BY s.name, p.name, pv.sku
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get all product variants error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product variants' },
      { status: 500 }
    );
  }
}


