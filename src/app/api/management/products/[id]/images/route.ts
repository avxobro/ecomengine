import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// POST - Add image to product
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { url, alt_text, display_order } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 });
    }

    const result = await pool.query(
      `INSERT INTO product_images (product_id, url, alt_text, display_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, url, alt_text || null, display_order || 0]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Add product image error:', error);
    return NextResponse.json(
      { error: 'Failed to add product image' },
      { status: 500 }
    );
  }
}

// GET - Get all images for a product
export async function GET(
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
      'SELECT * FROM product_images WHERE product_id = $1 ORDER BY display_order, created_at',
      [id]
    );

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get product images error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product images' },
      { status: 500 }
    );
  }
}

