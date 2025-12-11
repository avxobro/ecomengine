import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import ComingSoon from '@/components/storefront/fonzo/ComingSoon';

export default async function FonzoHomePage() {
  // Verify store exists
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['fonzo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return <ComingSoon storeId={store.id} />;
}