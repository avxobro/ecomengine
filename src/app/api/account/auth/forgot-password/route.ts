import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import crypto from 'crypto';
import { sendEmail } from '@/lib/emails/email-client';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find customer by email
    const result = await pool.query(
      'SELECT id, email, name FROM customers WHERE email = $1',
      [email]
    );

    // Always return success to prevent email enumeration
    if (result.rows.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists with that email, a password reset link has been sent.',
      });
    }

    const customer = result.rows[0];

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date();
    resetExpires.setHours(resetExpires.getHours() + 1); // Token expires in 1 hour

    // Save reset token to database
    await pool.query(
      'UPDATE customers SET password_reset_token = $1, password_reset_expires = $2 WHERE id = $3',
      [resetToken, resetExpires, customer.id]
    );

    // Generate reset URL
    const bubbloDomain = process.env.BUBBLO_DOMAIN;
    const baseUrl = bubbloDomain
      ? `https://${bubbloDomain}`
      : `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/bubblo`;

    const resetUrl = `${baseUrl}/account/reset-password?token=${resetToken}`;

    // Send password reset email
    try {
      await sendEmail({
        to: customer.email,
        subject: 'Reset Your Bubblo Password',
        brand: 'bubblo',
        template: 'password-reset',
        data: {
          customer_name: customer.name || 'Customer',
          reset_url: resetUrl,
          expiry_time: '1 hour',
        },
      });
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);
      // Don't fail the request if email fails, but log it
    }

    return NextResponse.json({
      success: true,
      message: 'If an account exists with that email, a password reset link has been sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'An error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}

