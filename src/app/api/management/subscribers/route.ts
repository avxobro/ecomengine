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
        nm.id,
        nm.email,
        nm.opt_in,
        nm.created_at,
        s.name as store_name
       FROM newsletter_members nm
       LEFT JOIN stores s ON nm.store_id = s.id
       ORDER BY nm.created_at DESC`
    );

    return NextResponse.json({ subscribers: result.rows });
  } catch (error) {
    console.error('Error fetching subscribers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscribers' },
      { status: 500 }
    );
  }
}








