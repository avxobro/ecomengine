import pool from './db';

/**
 * Generate the next sequential order number
 * Format: ORD: 1, ORD: 2, etc.
 */
export async function generateOrderNumber(): Promise<string> {
  const result = await pool.query('SELECT get_next_order_number() as order_number');
  return result.rows[0].order_number;
}


