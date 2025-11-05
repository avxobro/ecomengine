import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// PUT update discount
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

    // Check if code already exists (excluding current discount)
    const existing = await pool.query(
      'SELECT id FROM discounts WHERE store_id = $1 AND code = $2 AND id != $3',
      [store_id, code, id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A discount with this code already exists in this store' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `UPDATE discounts 
       SET store_id = $1, code = $2, type = $3, value = $4, min_purchase = $5, max_uses = $6, expires_at = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [store_id, code, type, value, min_purchase, max_uses, expires_at, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Discount not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Update discount error:', error);
    return NextResponse.json(
      { error: 'Failed to update discount' },
      { status: 500 }
    );
  }
}

// DELETE discount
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
      'DELETE FROM discounts WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Discount not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete discount error:', error);
    return NextResponse.json(
      { error: 'Failed to delete discount' },
      { status: 500 }
    );
  }
}

