import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// PUT update variant
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  const client = await pool.connect();
  
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: productId, variantId } = await params;
    const { sku, price, compare_at_price, is_default, is_active, option_value_ids } = await request.json();

    if (!sku || price === undefined) {
      return NextResponse.json(
        { error: 'SKU and price are required' },
        { status: 400 }
      );
    }

    // Check if SKU already exists (excluding current variant)
    const existing = await client.query(
      'SELECT id FROM product_variants WHERE sku = $1 AND id != $2',
      [sku, variantId]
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
        'UPDATE product_variants SET is_default = false WHERE product_id = $1 AND id != $2',
        [productId, variantId]
      );
    }

    // Update variant
    const result = await client.query(
      `UPDATE product_variants 
       SET sku = $1, price = $2, compare_at_price = $3, is_default = $4, is_active = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 AND product_id = $7
       RETURNING *`,
      [sku, price, compare_at_price || null, is_default, is_active, variantId, productId]
    );

    if (result.rows.length === 0) {
      await client.query('ROLLBACK');
      return NextResponse.json(
        { error: 'Variant not found' },
        { status: 404 }
      );
    }

    // Update variant options if provided
    if (option_value_ids) {
      // Delete existing options
      await client.query(
        'DELETE FROM product_variant_options WHERE product_variant_id = $1',
        [variantId]
      );

      // Add new options
      if (option_value_ids.length > 0) {
        for (const valueId of option_value_ids) {
          await client.query(
            'INSERT INTO product_variant_options (product_variant_id, variant_option_value_id) VALUES ($1, $2)',
            [variantId, valueId]
          );
        }
      }
    }

    await client.query('COMMIT');

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update variant error:', error);
    return NextResponse.json(
      { error: 'Failed to update variant' },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}

// DELETE variant
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { variantId } = await params;

    const result = await pool.query(
      'DELETE FROM product_variants WHERE id = $1 RETURNING id',
      [variantId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Variant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete variant error:', error);
    return NextResponse.json(
      { error: 'Failed to delete variant' },
      { status: 500 }
    );
  }
}
