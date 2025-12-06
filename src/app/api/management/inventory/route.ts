import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// POST create inventory record
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { product_variant_id, quantity } = await request.json();

    if (!product_variant_id || quantity === undefined) {
      return NextResponse.json(
        { error: 'Product variant ID and quantity are required' },
        { status: 400 }
      );
    }

    // Check if inventory already exists for this variant
    const existing = await pool.query(
      'SELECT id FROM inventory WHERE product_variant_id = $1',
      [product_variant_id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'Inventory record already exists for this product variant' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO inventory (product_variant_id, quantity, reserved) 
       VALUES ($1, $2, 0) 
       RETURNING *`,
      [product_variant_id, quantity]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create inventory error:', error);
    return NextResponse.json(
      { error: 'Failed to create inventory' },
      { status: 500 }
    );
  }
}

