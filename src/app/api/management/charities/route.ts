import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    verifyToken(token);

    const result = await pool.query(
      `SELECT 
        cd.*,
        CASE 
          WHEN cd.store_id IS NULL THEN 'All Stores'
          ELSE s.name
        END as store_name
       FROM charity_donations cd
       LEFT JOIN stores s ON cd.store_id = s.id
       ORDER BY cd.display_order ASC, cd.name ASC`
    );

    return NextResponse.json({ charities: result.rows });
  } catch (error) {
    console.error('Error fetching charities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch charities' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    verifyToken(token);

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

    // Validate required fields
    if (!store_id || !name || !percentage) {
      return NextResponse.json(
        { error: 'Store, name, and percentage are required' },
        { status: 400 }
      );
    }

    // Handle "all stores" selection
    const actualStoreId = store_id === 'all' ? null : store_id;

    // Validate percentage
    if (percentage <= 0 || percentage > 100) {
      return NextResponse.json(
        { error: 'Percentage must be between 0.01 and 100' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO charity_donations 
        (store_id, name, description, percentage, charity_number, website_url, logo_url, is_active, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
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
      ]
    );

    return NextResponse.json({ charity: result.rows[0] });
  } catch (error) {
    console.error('Error creating charity:', error);
    return NextResponse.json(
      { error: 'Failed to create charity' },
      { status: 500 }
    );
  }
}