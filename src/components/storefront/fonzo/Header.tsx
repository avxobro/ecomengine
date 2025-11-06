'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Heart, Menu, X, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';
import { useRouter } from 'next/navigation';

interface StorefrontHeaderProps {
  store: Store;
  categories: { id: string; name: string; slug: string }[];
  brands: { id: string; name: string; slug: string }[];
}

export default function Header({ store, categories, brands }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const router = useRouter();

  return (
    <header className="bg-black text-white sticky top-0 z-50 shadow-xl border-b-4 border-[#DC2626]">
      {/* Promo Banner */}
      <div className="bg-gradient-to-r from-[#DC2626] to-[#F97316] py-2">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm font-bold flex items-center justify-center gap-2">
            <Zap className="h-4 w-4" />
            FREE DELIVERY ON ORDERS OVER £30
            <Zap className="h-4 w-4" />
          </p>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-5">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href={`/${store.slug}`} className="flex items-center">
            <div className="relative">
              <h1 className="text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#EF4444] via-[#F97316] to-[#FBBF24]">
                FONZO
              </h1>
              <div className="absolute -bottom-1 left-0 right-0 h-1 bg-gradient-to-r from-[#EF4444] to-[#FBBF24] rounded-full"></div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link 
              href={`/${store.slug}`} 
              className="text-white hover:text-[#EF4444] font-bold text-sm uppercase tracking-wide transition-colors"
            >
              Home
            </Link>
            
            {categories.length > 0 && (
              <div className="relative group">
                <button className="text-white hover:text-red-500 font-bold text-sm uppercase tracking-wide transition-colors">
                  Categories
                </button>
                <div className="absolute top-full left-0 mt-2 w-56 bg-gray-900 border-2 border-[#DC2626] rounded-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-2xl">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/${store.slug}/category/${category.slug}`}
                      className="block px-4 py-3 text-sm text-white hover:bg-[#DC2626] font-medium transition-colors"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {brands.length > 0 && (
              <div className="relative group">
                <button className="text-white hover:text-red-500 font-bold text-sm uppercase tracking-wide transition-colors">
                  Brands
                </button>
                <div className="absolute top-full left-0 mt-2 w-56 bg-gray-900 border-2 border-[#DC2626] rounded-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all shadow-2xl">
                  {brands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={`/${store.slug}/brand/${brand.slug}`}
                      className="block px-4 py-3 text-sm text-white hover:bg-[#DC2626] font-medium transition-colors"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <Link 
              href={`/${store.slug}`} 
              className="text-white hover:text-[#EF4444] font-bold text-sm uppercase tracking-wide transition-colors"
            >
              Deals
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link href={`/${store.slug}/account/login`} className="hidden md:block">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-white hover:bg-white/10"
              >
                Sign In
              </Button>
            </Link>

            <Link href={`/${store.slug}/account/dashboard`}>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-white hover:bg-white/10"
              >
                <User className="h-5 w-5" />
              </Button>
            </Link>
            
            <Button 
              variant="ghost" 
              size="sm"
              className="text-white hover:bg-white/10 relative"
              onClick={() => router.push(`/${store.slug}/account/wishlist`)}
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#DC2626] text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </Button>

            <Button 
              className="bg-gradient-to-r from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] text-white font-bold relative"
              size="sm"
              onClick={openCart}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="ml-2">{itemCount}</span>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FBBF24] text-black text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden text-white hover:bg-white/10"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-gray-900 border-t-2 border-[#DC2626]">
          <nav className="flex flex-col max-w-7xl mx-auto px-4 py-4">
            <Link 
              href={`/${store.slug}`}
              className="px-4 py-3 text-white hover:bg-[#DC2626] rounded-lg font-bold uppercase text-sm"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            
            {categories.length > 0 && (
              <>
                <div className="px-4 pt-4 pb-2 flex items-center gap-2">
                  <div className="h-px flex-1 bg-[#DC2626]"></div>
                  <p className="text-xs font-bold text-[#EF4444] uppercase tracking-wider">
                    Categories
                  </p>
                  <div className="h-px flex-1 bg-red-600"></div>
                </div>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/${store.slug}/category/${category.slug}`}
                    className="px-4 py-3 text-white hover:bg-[#DC2626] rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {category.name}
                  </Link>
                ))}
              </>
            )}

            {brands.length > 0 && (
              <>
                <div className="px-4 pt-4 pb-2 flex items-center gap-2">
                  <div className="h-px flex-1 bg-[#DC2626]"></div>
                  <p className="text-xs font-bold text-[#EF4444] uppercase tracking-wider">
                    Brands
                  </p>
                  <div className="h-px flex-1 bg-red-600"></div>
                </div>
                {brands.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/${store.slug}/brand/${brand.slug}`}
                    className="px-4 py-3 text-white hover:bg-[#DC2626] rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {brand.name}
                  </Link>
                ))}
              </>
            )}

            <Link 
              href={`/${store.slug}`}
              className="px-4 py-3 text-white hover:bg-[#DC2626] rounded-lg font-bold uppercase text-sm"
              onClick={() => setMobileMenuOpen(false)}
            >
              Deals
            </Link>

            <div className="border-t-2 border-[#DC2626] mt-4 pt-4 flex gap-2">
              <Link href={`/${store.slug}/account/login`} className="flex-1">
                <Button className="w-full bg-gradient-to-r from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] font-bold">
                  Sign In
                </Button>
              </Link>
              <Link href={`/${store.slug}/account/register`} className="flex-1">
                <Button className="w-full bg-[#FBBF24] text-black hover:bg-[#FCD34D] font-bold">
                  Register
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

