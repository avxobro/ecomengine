import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import WishlistClient from './WishlistClient';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `My Wishlist | ${storeName}`,
    description: `View your saved items`,
  };
}

export default async function WishlistPage() {
  // Verify store exists
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  // Verify customer is logged in
  const token = await getCustomerCookie();
  
  if (!token) {
    redirect('/bubblo/account/login');
  }

  const customerAuth = await verifyToken(token);
  
  if (!customerAuth) {
    redirect('/bubblo/account/login');
  }

  return (
    <div className="bg-[#FFFFFF]">
      {/* Hero Section */}
      <div className="bg-[#FFEE3E] py-12 text-center border-b-4 border-[#0F140A]">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-2 uppercase bubblo-heading">My Wishlist</h1>
          <p className="text-xl font-bold text-[#0F140A]">Your saved favorites 💚</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <WishlistClient storeSlug="bubblo" />
      </div>
    </div>
  );
}

