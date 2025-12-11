import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    verifyToken(token);

    const { id } = await params;
    const body = await request.json();
    const {
      store_id,
      name,
      description,
      percentage,
      charity_number,
      website_url,
      logo_url,
      is_active,
      display_order,
    } = body;

    // If only updating is_active (for toggle)
    if (Object.keys(body).length === 1 && 'is_active' in body) {
      const result = await pool.query(
        'UPDATE charity_donations SET is_active = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
        [is_active, id]
      );

      if (result.rows.length === 0) {
        return NextResponse.json({ error: 'Charity not found' }, { status: 404 });
      }

      return NextResponse.json({ charity: result.rows[0] });
    }

    // Full update
    if (!store_id || !name || !percentage) {
      return NextResponse.json(
        { error: 'Store, name, and percentage are required' },
        { status: 400 }
      );
    }

    // Handle "all stores" selection
    const actualStoreId = store_id === 'all' ? null : store_id;

    if (percentage <= 0 || percentage > 100) {
      return NextResponse.json(
        { error: 'Percentage must be between 0.01 and 100' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE charity_donations 
       SET store_id = $1, name = $2, description = $3, percentage = $4, 
           charity_number = $5, website_url = $6, logo_url = $7, 
           is_active = $8, display_order = $9, updated_at = CURRENT_TIMESTAMP
       WHERE id = $10
       RETURNING *`,
      [
        actualStoreId,
        name,
        description || null,
        percentage,
        charity_number || null,
        website_url || null,
        logo_url || null,
        is_active !== false,
        display_order || 0,
        id,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Charity not found' }, { status: 404 });
    }

    return NextResponse.json({ charity: result.rows[0] });
  } catch (error) {
    console.error('Error updating charity:', error);
    return NextResponse.json(
      { error: 'Failed to update charity' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    verifyToken(token);

    const { id } = await params;

    // Check if charity is referenced in any orders
    const ordersCheck = await pool.query(
      'SELECT COUNT(*) as count FROM orders WHERE charity_donation_id = $1',
      [id]
    );

    if (parseInt(ordersCheck.rows[0].count) > 0) {
      return NextResponse.json(
        { error: 'Cannot delete charity that has been used in orders. Deactivate it instead.' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      'DELETE FROM charity_donations WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Charity not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Charity deleted successfully' });
  } catch (error) {
    console.error('Error deleting charity:', error);
    return NextResponse.json(
      { error: 'Failed to delete charity' },
      { status: 500 }
    );
  }
}