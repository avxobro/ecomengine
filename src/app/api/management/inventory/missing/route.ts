import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET products without inventory records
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
        string_agg(vo.display_name || ': ' || vov.display_value, ', ' ORDER BY vo.display_name) as variant_options
      FROM product_variants pv
      LEFT JOIN products p ON pv.product_id = p.id
      LEFT JOIN stores s ON p.store_id = s.id
      LEFT JOIN inventory i ON pv.id = i.product_variant_id
      LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
      LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
      LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
      WHERE i.id IS NULL AND pv.is_active = true
      GROUP BY pv.id, p.id, p.name, pv.sku, s.name
      ORDER BY p.created_at DESC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get products without inventory error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

