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
        we.id,
        we.first_name,
        we.last_name,
        we.business_name,
        we.email,
        we.phone,
        we.business_type,
        we.business_type_other,
        we.message,
        we.status,
        we.notes,
        we.created_at,
        s.name as store_name
       FROM wholesale_enquiries we
       LEFT JOIN stores s ON we.store_id = s.id
       ORDER BY we.created_at DESC`
    );

    return NextResponse.json({ leads: result.rows });
  } catch (error) {
    console.error('Error fetching wholesale leads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wholesale leads' },
      { status: 500 }
    );
  }
}








