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

    const { product_id, quantity } = await request.json();

    if (!product_id || quantity === undefined) {
      return NextResponse.json(
        { error: 'Product ID and quantity are required' },
        { status: 400 }
      );
    }

    // Check if inventory already exists for this product
    const existing = await pool.query(
      'SELECT id FROM inventory WHERE product_id = $1',
      [product_id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'Inventory record already exists for this product' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO inventory (product_id, quantity, reserved) 
       VALUES ($1, $2, 0) 
       RETURNING *`,
      [product_id, quantity]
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

