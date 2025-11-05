import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// POST create new discount
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { store_id, code, type, value, min_purchase, max_uses, expires_at } = await request.json();

    if (!store_id || !code || !type || value === undefined) {
      return NextResponse.json(
        { error: 'Store, code, type, and value are required' },
        { status: 400 }
      );
    }

    if (type === 'percentage' && (value < 0 || value > 100)) {
      return NextResponse.json(
        { error: 'Percentage must be between 0 and 100' },
        { status: 400 }
      );
    }

    // Check if code already exists in this store
    const existing = await pool.query(
      'SELECT id FROM discounts WHERE store_id = $1 AND code = $2',
      [store_id, code]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A discount with this code already exists in this store' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO discounts (store_id, code, type, value, min_purchase, max_uses, expires_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING *`,
      [store_id, code, type, value, min_purchase, max_uses, expires_at]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create discount error:', error);
    return NextResponse.json(
      { error: 'Failed to create discount' },
      { status: 500 }
    );
  }
}

