import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { email, storeId } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingMember = await pool.query(
      'SELECT id, opt_in FROM newsletter_members WHERE email = $1 AND (store_id = $2 OR store_id IS NULL)',
      [email.toLowerCase(), storeId || null]
    );

    if (existingMember.rows.length > 0) {
      const member = existingMember.rows[0];
      
      if (member.opt_in) {
        return NextResponse.json(
          { message: 'You are already subscribed!' },
          { status: 200 }
        );
      } else {
        // Re-enable opt_in if they previously unsubscribed
        await pool.query(
          'UPDATE newsletter_members SET opt_in = true, updated_at = CURRENT_TIMESTAMP WHERE email = $1',
          [email.toLowerCase()]
        );
        
        return NextResponse.json(
          { message: 'Welcome back! You have been re-subscribed.' },
          { status: 200 }
        );
      }
    }

    // Insert new subscriber
    await pool.query(
      `INSERT INTO newsletter_members (email, opt_in, store_id, created_at, updated_at)
       VALUES ($1, true, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [email.toLowerCase(), storeId || null]
    );

    return NextResponse.json(
      { message: 'Successfully subscribed to newsletter!' },
      { status: 201 }
    );

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return NextResponse.json(
      { error: 'Failed to subscribe. Please try again.' },
      { status: 500 }
    );
  }
}






