import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      firstName, 
      lastName, 
      businessName, 
      email, 
      phone, 
      businessType, 
      message,
      storeSlug 
    } = body;

    // Validate required fields
    if (!firstName || !lastName || !businessName || !email || !phone || !businessType) {
      return NextResponse.json(
        { error: 'All required fields must be filled' },
        { status: 400 }
      );
    }

    // Get store ID from slug
    let storeId = null;
    if (storeSlug) {
      const storeResult = await pool.query(
        'SELECT id FROM stores WHERE slug = $1',
        [storeSlug]
      );
      if (storeResult.rows.length > 0) {
        storeId = storeResult.rows[0].id;
      }
    }

    // Insert the enquiry
    const result = await pool.query(
      `INSERT INTO wholesale_enquiries 
        (store_id, first_name, last_name, business_name, email, phone, business_type, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [storeId, firstName, lastName, businessName, email, phone, businessType, message || null]
    );

    return NextResponse.json({ 
      success: true, 
      message: 'Enquiry submitted successfully!',
      id: result.rows[0].id 
    });

  } catch (error) {
    console.error('Error submitting wholesale enquiry:', error);
    return NextResponse.json(
      { error: 'Failed to submit enquiry' },
      { status: 500 }
    );
  }
}








