import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all variants for a product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const result = await pool.query(
      `SELECT 
        pv.*,
        i.quantity,
        i.reserved,
        COALESCE(
          json_agg(
            json_build_object(
              'option_name', vo.display_name,
              'value', vov.display_value,
              'option_id', vo.id,
              'value_id', vov.id
            ) ORDER BY vo.display_name
          ) FILTER (WHERE vo.id IS NOT NULL),
          '[]'
        ) as options
      FROM product_variants pv
      LEFT JOIN inventory i ON i.product_variant_id = pv.id
      LEFT JOIN product_variant_options pvo ON pvo.product_variant_id = pv.id
      LEFT JOIN variant_option_values vov ON vov.id = pvo.variant_option_value_id
      LEFT JOIN variant_options vo ON vo.id = vov.variant_option_id
      WHERE pv.product_id = $1
      GROUP BY pv.id, i.quantity, i.reserved
      ORDER BY pv.is_default DESC, pv.created_at`,
      [id]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get variants error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch variants' },
      { status: 500 }
    );
  }
}

// POST create new variant
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const client = await pool.connect();
  
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: productId } = await params;
    const { sku, price, compare_at_price, is_default, is_active, quantity, option_value_ids } = await request.json();

    if (!sku || price === undefined || quantity === undefined) {
      return NextResponse.json(
        { error: 'SKU, price, and quantity are required' },
        { status: 400 }
      );
    }

    // Check if SKU already exists
    const existing = await client.query(
      'SELECT id FROM product_variants WHERE sku = $1',
      [sku]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A variant with this SKU already exists' },
        { status: 409 }
      );
    }

    await client.query('BEGIN');

    // If this is set as default, unset other defaults
    if (is_default) {
      await client.query(
        'UPDATE product_variants SET is_default = false WHERE product_id = $1',
        [productId]
      );
    }

    // Create variant
    const variantResult = await client.query(
      `INSERT INTO product_variants (product_id, sku, price, compare_at_price, is_default, is_active) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [productId, sku, price, compare_at_price || null, is_default, is_active]
    );

    const variant = variantResult.rows[0];

    // Add variant options
    if (option_value_ids && option_value_ids.length > 0) {
      for (const valueId of option_value_ids) {
        await client.query(
          'INSERT INTO product_variant_options (product_variant_id, variant_option_value_id) VALUES ($1, $2)',
          [variant.id, valueId]
        );
      }
    }

    // Create inventory record
    await client.query(
      'INSERT INTO inventory (product_variant_id, quantity, reserved) VALUES ($1, $2, 0)',
      [variant.id, quantity]
    );

    await client.query('COMMIT');

    return NextResponse.json(variant, { status: 201 });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create variant error:', error);
    return NextResponse.json(
      { error: 'Failed to create variant' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
