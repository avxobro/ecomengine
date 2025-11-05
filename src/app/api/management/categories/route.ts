import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET categories (optionally filtered by store)
export async function GET(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const storeId = searchParams.get('store_id');

    let result;
    if (storeId) {
      result = await pool.query(
        'SELECT id, name, slug FROM categories WHERE store_id = $1 ORDER BY name',
        [storeId]
      );
    } else {
      result = await pool.query(
        'SELECT id, name, slug, store_id FROM categories ORDER BY name'
      );
    }

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get categories error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}

// POST create new category
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { store_id, parent_id, name, slug, description } = await request.json();

    if (!store_id || !name || !slug) {
      return NextResponse.json(
        { error: 'Store, name, and slug are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists in this store
    const existing = await pool.query(
      'SELECT id FROM categories WHERE store_id = $1 AND slug = $2',
      [store_id, slug]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A category with this slug already exists in this store' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO categories (store_id, parent_id, name, slug, description) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [store_id, parent_id, name, slug, description || null]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create category error:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

