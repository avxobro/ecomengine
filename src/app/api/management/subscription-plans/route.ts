import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { isValidPackSize } from '@/lib/subscription-utils';

// GET all subscription plans
export async function GET() {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await pool.query(`
      SELECT 
        sp.*,
        p.name as product_name,
        p.slug as product_slug,
        s.name as store_name,
        s.slug as store_slug
      FROM subscription_plans sp
      LEFT JOIN products p ON sp.product_id = p.id
      LEFT JOIN stores s ON sp.store_id = s.id
      ORDER BY s.name, p.name, sp.pack_size, sp.interval_days
    `);

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Get subscription plans error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscription plans' },
      { status: 500 }
    );
  }
}

// POST create new subscription plan
export async function POST(request: NextRequest) {
  try {
    const token = await getAdminCookie();
    
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { store_id, product_id, name, description, pack_size, interval_days, price, stripe_price_id } = await request.json();

    if (!store_id || !product_id || !name || !pack_size || !interval_days || !price) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get store slug to validate pack size
    const storeResult = await pool.query('SELECT slug FROM stores WHERE id = $1', [store_id]);
    if (storeResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      );
    }

    const storeSlug = storeResult.rows[0].slug;

    // Validate pack_size is valid for this store
    if (!isValidPackSize(storeSlug, pack_size)) {
      const packSizes = [4, 12].includes(pack_size) && storeSlug === 'bubblo' 
        ? '4 or 12' 
        : [6, 18, 24].includes(pack_size) && storeSlug === 'fonzo'
        ? '6, 18, or 24'
        : 'valid for this store';
      return NextResponse.json(
        { error: `Pack size ${pack_size} is not valid. For ${storeSlug}, allowed sizes are: ${storeSlug === 'bubblo' ? '4, 12' : storeSlug === 'fonzo' ? '6, 18, 24' : '6, 12'}` },
        { status: 400 }
      );
    }

    if (interval_days !== 15 && interval_days !== 30) {
      return NextResponse.json(
        { error: 'Interval must be 15 or 30 days' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO subscription_plans 
       (store_id, product_id, name, description, pack_size, interval_days, price, stripe_price_id, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [store_id, product_id, name, description || null, pack_size, interval_days, price, stripe_price_id || null, true]
    );

    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error: any) {
    console.error('Create subscription plan error:', error);
    
    // Handle unique constraint violation
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'A subscription plan with this configuration already exists' },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to create subscription plan' },
      { status: 500 }
    );
  }
}


