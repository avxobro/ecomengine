import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { subscribeToList } from '@/lib/klaviyo';

export async function POST(request: NextRequest) {
  try {
    const { email, storeId } = await request.json();
    
    console.log('[Newsletter Subscribe] Request received:', { email, storeId });

    if (!email || !email.includes('@')) {
      console.log('[Newsletter Subscribe] Invalid email format:', email);
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    // Get store slug for Klaviyo
    let storeSlug: 'bubblo' | 'fonzo' = 'bubblo';
    if (storeId) {
      const storeResult = await pool.query('SELECT slug FROM stores WHERE id = $1', [storeId]);
      if (storeResult.rows.length > 0) {
        storeSlug = storeResult.rows[0].slug as 'bubblo' | 'fonzo';
      }
    }

    const normalizedEmail = email.toLowerCase();
    console.log('[Newsletter Subscribe] Normalized email:', normalizedEmail, 'Store:', storeSlug);

    // Check if email already exists
    const existingMember = await pool.query(
      'SELECT id, opt_in FROM newsletter_members WHERE email = $1 AND (store_id = $2 OR store_id IS NULL)',
      [normalizedEmail, storeId || null]
    );

    console.log('[Newsletter Subscribe] Existing member check:', { 
      found: existingMember.rows.length > 0,
      opt_in: existingMember.rows[0]?.opt_in 
    });

    if (existingMember.rows.length > 0) {
      const member = existingMember.rows[0];
      
      if (member.opt_in) {
        console.log('[Newsletter Subscribe] Already subscribed, attempting Klaviyo sync anyway');
        // Still try to sync with Klaviyo in case they're not in the list
        try {
          const klaviyoResult = await subscribeToList(normalizedEmail, storeSlug);
          console.log('[Newsletter Subscribe] Klaviyo sync result (already subscribed):', klaviyoResult);
        } catch (error) {
          console.error('[Newsletter Subscribe] Klaviyo sync error (already subscribed):', error);
        }
        
        return NextResponse.json(
          { message: 'You are already subscribed!' },
          { status: 200 }
        );
      } else {
        console.log('[Newsletter Subscribe] Re-subscribing previously unsubscribed user');
        // Re-enable opt_in if they previously unsubscribed
        await pool.query(
          'UPDATE newsletter_members SET opt_in = true, updated_at = CURRENT_TIMESTAMP WHERE email = $1',
          [normalizedEmail]
        );

        // Re-subscribe to Klaviyo list
        try {
          console.log('[Newsletter Subscribe] Attempting Klaviyo re-subscription for:', normalizedEmail);
          const klaviyoResult = await subscribeToList(normalizedEmail, storeSlug);
          console.log('[Newsletter Subscribe] Klaviyo re-subscription result:', klaviyoResult);
        } catch (error) {
          console.error('[Newsletter Subscribe] Failed to re-subscribe to Klaviyo:', error);
        }
        
        return NextResponse.json(
          { message: 'Welcome back! You have been re-subscribed.' },
          { status: 200 }
        );
      }
    }

    console.log('[Newsletter Subscribe] New subscriber, inserting into database');
    // Insert new subscriber
    await pool.query(
      `INSERT INTO newsletter_members (email, opt_in, store_id, created_at, updated_at)
       VALUES ($1, true, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [normalizedEmail, storeId || null]
    );
    console.log('[Newsletter Subscribe] Database insert successful');

    // Subscribe to Klaviyo list
    console.log('[Newsletter Subscribe] Attempting Klaviyo subscription for:', normalizedEmail, 'Store:', storeSlug);
    try {
      const klaviyoResult = await subscribeToList(normalizedEmail, storeSlug);
      console.log('[Newsletter Subscribe] Klaviyo subscription result:', klaviyoResult);
      if (!klaviyoResult) {
        console.warn(`[Newsletter Subscribe] Klaviyo subscription returned false for ${storeSlug} - check API keys and list ID`);
      }
    } catch (error) {
      // Log error but don't fail the subscription if Klaviyo fails
      console.error(`[Newsletter Subscribe] Failed to subscribe to Klaviyo (${storeSlug}):`, error);
      if (error instanceof Error) {
        console.error('[Newsletter Subscribe] Error details:', error.message, error.stack);
      }
    }

    console.log('[Newsletter Subscribe] Successfully completed for:', normalizedEmail);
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







