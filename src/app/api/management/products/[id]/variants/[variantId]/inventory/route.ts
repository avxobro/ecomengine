import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// PUT update variant inventory
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { variantId } = await params;
    const { quantity } = await request.json();

    if (quantity === undefined || quantity < 0) {
      return NextResponse.json(
        { error: 'Valid quantity is required' },
        { status: 400 }
      );
    }

    // Update or insert inventory
    const result = await pool.query(
      `INSERT INTO inventory (product_variant_id, quantity, reserved)
       VALUES ($1, $2, 0)
       ON CONFLICT (product_variant_id)
       DO UPDATE SET quantity = $2, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [variantId, quantity]
    );

    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Update inventory error:', error);
    return NextResponse.json(
      { error: 'Failed to update inventory' },
      { status: 500 }
    );
  }
}
