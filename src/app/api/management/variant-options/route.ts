import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all variant options with their values
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      `SELECT 
        vo.*,
        json_agg(
          json_build_object(
            'id', vov.id,
            'value', vov.value,
            'display_value', vov.display_value
          ) ORDER BY vov.display_value
        ) as values
      FROM variant_options vo
      LEFT JOIN variant_option_values vov ON vov.variant_option_id = vo.id
      GROUP BY vo.id
      ORDER BY vo.display_name`
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get variant options error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch variant options' },
      { status: 500 }
    );
  }
}

// POST create new variant option value
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { variant_option_id, value, display_value } = await request.json();

    if (!variant_option_id || !value || !display_value) {
      return NextResponse.json(
        { error: 'Variant option ID, value, and display value are required' },
        { status: 400 }
      );
    }

    // Check if value already exists for this option
    const existing = await pool.query(
      'SELECT id FROM variant_option_values WHERE variant_option_id = $1 AND value = $2',
      [variant_option_id, value]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'This value already exists for this option' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO variant_option_values (variant_option_id, value, display_value) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
      [variant_option_id, value, display_value]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create variant option value error:', error);
    return NextResponse.json(
      { error: 'Failed to create variant option value' },
      { status: 500 }
    );
  }
}
