import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import WishlistClient from './WishlistClient';
import { Sparkles } from 'lucide-react';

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
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Decorative Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="h-6 w-6 text-[#FF4A5D] animate-pulse" />
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm block italic">Saved Intel</span>
            <Sparkles className="h-6 w-6 text-[#FF4A5D] animate-pulse" />
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            My <span className="text-[#93D1FD]">Wishlist</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Items marked for future infiltration. 🫧
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 relative z-10">
        <WishlistClient storeSlug="bubblo" />
      </div>
    </div>
  );
}
