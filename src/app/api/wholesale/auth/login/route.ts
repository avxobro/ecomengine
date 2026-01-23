import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import { generateToken } from '@/lib/auth/jwt';
import { setCustomerCookie } from '@/lib/auth/cookies';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Find customer with wholesale access
    const result = await pool.query(
      'SELECT * FROM customers WHERE email = $1 AND is_wholesale = TRUE',
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Invalid credentials or no wholesale access' },
        { status: 401 }
      );
    }

    const customer = result.rows[0];

    // Verify password
    const isValid = await bcrypt.compare(password, customer.password_hash);

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = await generateToken({
      id: customer.id,
      email: customer.email,
      name: customer.name,
      type: 'customer',
    });

    // Set cookie
    await setCustomerCookie(token);

    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        is_wholesale: customer.is_wholesale,
      },
    });
  } catch (error) {
    console.error('Wholesale login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
