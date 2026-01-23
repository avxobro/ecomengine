import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// PUT update product
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { store_id, brand_id, category_id, name, slug, description, price, compare_at_price, is_subscription_eligible, is_wholesale } = await request.json();

    if (!store_id || !name || !slug || price === undefined) {
      return NextResponse.json(
        { error: 'Store, name, slug, and price are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists (excluding current product)
    const existing = await pool.query(
      'SELECT id FROM products WHERE store_id = $1 AND slug = $2 AND id != $3',
      [store_id, slug, id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A product with this slug already exists in this store' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `UPDATE products 
       SET store_id = $1, brand_id = $2, category_id = $3, name = $4, slug = $5, description = $6, price = $7, compare_at_price = $8, is_subscription_eligible = $9, is_wholesale = $10, updated_at = CURRENT_TIMESTAMP
       WHERE id = $11
       RETURNING *`,
      [store_id, brand_id || null, category_id || null, name, slug, description || null, price, compare_at_price || null, is_subscription_eligible || false, is_wholesale || false, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Update product error:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

// DELETE product
export async function DELETE(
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
      'DELETE FROM products WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}

