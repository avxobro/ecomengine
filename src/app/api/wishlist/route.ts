import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

// GET - Fetch customer's wishlist
export async function GET(request: NextRequest) {
  try {
    const token = await getCustomerCookie();
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customer = await verifyToken(token);
    
    if (!customer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(
      `SELECT w.id, w.product_id, w.created_at,
              p.name, p.price, p.slug,
              s.slug as store_slug,
              (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as image_url
       FROM wishlists w
       JOIN products p ON w.product_id = p.id
       JOIN stores s ON p.store_id = s.id
       WHERE w.customer_id = $1
       ORDER BY w.created_at DESC`,
      [customer.id]
    );

    return NextResponse.json({ items: result.rows });
  } catch (error) {
    console.error('Fetch wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wishlist' },
      { status: 500 }
    );
  }
}

// POST - Add item to wishlist
export async function POST(request: NextRequest) {
  try {
    const token = await getCustomerCookie();
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customer = await verifyToken(token);
    
    if (!customer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { product_id } = await request.json();

    if (!product_id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Check if already in wishlist
    const existing = await pool.query(
      'SELECT id FROM wishlists WHERE customer_id = $1 AND product_id = $2',
      [customer.id, product_id]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { message: 'Already in wishlist' },
        { status: 200 }
      );
    }

    // Add to wishlist
    await pool.query(
      'INSERT INTO wishlists (customer_id, product_id) VALUES ($1, $2)',
      [customer.id, product_id]
    );

    return NextResponse.json(
      { message: 'Added to wishlist' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add to wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to add to wishlist' },
      { status: 500 }
    );
  }
}

// DELETE - Remove item from wishlist
export async function DELETE(request: NextRequest) {
  try {
    const token = await getCustomerCookie();
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const customer = await verifyToken(token);
    
    if (!customer) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const product_id = searchParams.get('product_id');

    if (!product_id) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    await pool.query(
      'DELETE FROM wishlists WHERE customer_id = $1 AND product_id = $2',
      [customer.id, product_id]
    );

    return NextResponse.json(
      { message: 'Removed from wishlist' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to remove from wishlist' },
      { status: 500 }
    );
  }
}

