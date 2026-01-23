import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// PUT update customer wholesale status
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
    const { is_wholesale } = await request.json();

    if (typeof is_wholesale !== 'boolean') {
      return NextResponse.json(
        { error: 'is_wholesale must be a boolean' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE customers 
       SET is_wholesale = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, email, name, is_wholesale`,
      [is_wholesale, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      customer: result.rows[0],
    });
  } catch (error) {
    console.error('Update wholesale status error:', error);
    return NextResponse.json(
      { error: 'Failed to update wholesale status' },
      { status: 500 }
    );
  }
}
