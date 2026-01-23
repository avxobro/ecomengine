import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET all products
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(`
      SELECT 
        p.*,
        s.name as store_name,
        b.name as brand_name,
        c.name as category_name
      FROM products p
      LEFT JOIN stores s ON p.store_id = s.id
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.created_at DESC
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST create new product
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { store_id, brand_id, category_id, name, slug, description, price, compare_at_price, is_subscription_eligible, is_wholesale } = await request.json();

    if (!store_id || !name || !slug || price === undefined) {
      return NextResponse.json(
        { error: 'Store, name, slug, and price are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists in this store
    const existing = await pool.query(
      'SELECT id FROM products WHERE store_id = $1 AND slug = $2',
      [store_id, slug]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'A product with this slug already exists in this store' },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `INSERT INTO products (store_id, brand_id, category_id, name, slug, description, price, compare_at_price, is_subscription_eligible, is_wholesale) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [store_id, brand_id || null, category_id || null, name, slug, description || null, price, compare_at_price || null, is_subscription_eligible || false, is_wholesale || false]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}

