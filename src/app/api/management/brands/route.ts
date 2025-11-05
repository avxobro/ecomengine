import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all brands
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      'SELECT * FROM brands ORDER BY name'
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get brands error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch brands' },
      { status: 500 }
    );
  }
}

// POST create new brand
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, slug, logo_url, description } = await request.json();

    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existing = await pool.query(
      'SELECT id FROM brands WHERE slug = $1',
      [slug]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A brand with this slug already exists' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO brands (name, slug, logo_url, description) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [name, slug, logo_url || null, description || null]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create brand error:', error);
    return NextResponse.json(
      { error: 'Failed to create brand' },
      { status: 500 }
    );
  }
}

