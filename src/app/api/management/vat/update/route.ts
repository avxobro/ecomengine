import { NextRequest, NextResponse } from 'next/server';
import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';
import { isValidVATRate } from '@/lib/vat';

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const token = await getAdminCookie();
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admin = await verifyToken(token);
    
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
      store_id, 
      vat_rate, 
      vat_number, 
      vat_registered, 
      reason, 
      changed_by 
    } = await request.json();

    // Validate required fields
    if (!store_id || typeof vat_rate !== 'number') {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate VAT rate
    if (!isValidVATRate(vat_rate)) {
      return NextResponse.json(
        { error: 'Invalid VAT rate. Must be between 0 and 1 (0% to 100%)' },
        { status: 400 }
      );
    }

    // Validate VAT number format if provided
    if (vat_number && vat_registered) {
      const vatNumberRegex = /^[A-Z]{2}[0-9]{9}$/; // Basic format: GB123456789
      if (!vatNumberRegex.test(vat_number.replace(/\s/g, ''))) {
        return NextResponse.json(
          { error: 'Invalid VAT number format. Expected format: GB123456789' },
          { status: 400 }
        );
      }
    }

    // Start transaction
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Get current VAT settings for history
      const currentResult = await client.query(
        'SELECT vat_rate, vat_number, vat_registered FROM stores WHERE id = $1',
        [store_id]
      );

      if (currentResult.rows.length === 0) {
        throw new Error('Store not found');
      }

      const currentSettings = currentResult.rows[0];

      // Update store VAT settings
      await client.query(
        `UPDATE stores 
         SET vat_rate = $1, 
             vat_number = $2, 
             vat_registered = $3, 
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4`,
        [vat_rate, vat_number, vat_registered, store_id]
      );

      // Record VAT rate change in history (only if rate changed)
      if (currentSettings.vat_rate !== vat_rate) {
        await client.query(
          `INSERT INTO vat_rate_history 
           (store_id, old_rate, new_rate, changed_by, reason, effective_date)
           VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)`,
          [
            store_id,
            currentSettings.vat_rate,
            vat_rate,
            changed_by || admin.email,
            reason || 'VAT rate updated via admin panel'
          ]
        );
      }

      await client.query('COMMIT');

      return NextResponse.json({
        success: true,
        message: 'VAT settings updated successfully',
        data: {
          store_id,
          vat_rate,
          vat_number,
          vat_registered,
          updated_at: new Date().toISOString(),
        }
      });

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

  } catch (error: any) {
    console.error('VAT update error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update VAT settings' },
      { status: 500 }
    );
  }
}