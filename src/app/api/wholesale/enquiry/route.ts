import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendEmail } from '@/lib/emails/email-client';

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
      businessTypeOther, 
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

    // Validate that if businessType is "other", businessTypeOther is provided
    if (businessType === 'other' && !businessTypeOther) {
      return NextResponse.json(
        { error: 'Please specify your business type' },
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
        (store_id, first_name, last_name, business_name, email, phone, business_type, business_type_other, message)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id`,
      [storeId, firstName, lastName, businessName, email, phone, businessType, businessTypeOther || null, message || null]
    );

    // Send confirmation email to customer
    try {
      await sendEmail({
        to: email,
        subject: 'Thank you for your wholesale enquiry - Bubblo',
        brand: storeSlug as 'bubblo' | 'fonzo',
        template: 'wholesale-enquiry-confirmation',
        data: {
          customer_name: `${firstName} ${lastName}`,
          customer_email: email,
          customer_phone: phone,
          business_name: businessName,
          business_type: businessType,
          business_type_other: businessTypeOther,
          message: message,
        },
      });
    } catch (emailError) {
      console.error('Failed to send customer confirmation email:', emailError);
      // Don't fail the request if email fails
    }

    // Send notification email to admins
    try {
      const adminEmail1 = process.env.ADMIN_ORDER_ALERTS_EMAIL_1;
      const adminEmail2 = process.env.ADMIN_ORDER_ALERTS_EMAIL_2;

      if (!adminEmail1) {
        console.error('Admin email 1 not configured');
      } else {
        await sendEmail({
          to: adminEmail1,
          cc: adminEmail2 || undefined,
          subject: `New Wholesale Enquiry - ${businessName}`,
          brand: storeSlug as 'bubblo' | 'fonzo',
          template: 'wholesale-enquiry-admin',
          data: {
            customer_name: `${firstName} ${lastName}`,
            customer_email: email,
            customer_phone: phone,
            business_name: businessName,
            business_type: businessType,
            business_type_other: businessTypeOther,
            message: message,
            submission_date: new Date().toLocaleString('en-GB', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            admin_url: process.env.NODE_ENV === 'production' 
              ? 'https://ecomengine-production.up.railway.app' 
              : 'http://localhost:3000',
          },
        });
      }
    } catch (emailError) {
      console.error('Failed to send admin notification email:', emailError);
      // Don't fail the request if email fails
    }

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








