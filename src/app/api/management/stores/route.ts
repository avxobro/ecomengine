import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all stores
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      'SELECT * FROM stores ORDER BY created_at DESC'
    );

    return NextResponse.json({ stores: result.rows });
  } catch (error) {
    console.error('Get stores error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stores' },
      { status: 500 }
    );
  }
}

// POST create new store
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, slug, domain, description, is_active } = await request.json();

    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existing = await pool.query(
      'SELECT id FROM stores WHERE slug = $1',
      [slug]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A store with this slug already exists' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO stores (name, slug, domain, description, is_active) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [name, slug, domain || null, description || null, is_active ?? true]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create store error:', error);
    return NextResponse.json(
      { error: 'Failed to create store' },
      { status: 500 }
    );
  }
}

