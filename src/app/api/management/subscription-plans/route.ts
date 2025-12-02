import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';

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

    // Validate pack_size and interval_days
    if (pack_size !== 6 && pack_size !== 12) {
      return NextResponse.json(
        { error: 'Pack size must be 6 or 12' },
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

