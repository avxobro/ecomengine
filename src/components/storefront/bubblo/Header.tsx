'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Heart, Menu, X } from 'lucide-react';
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
    <header className="bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#F97316] text-white sticky top-0 z-50 shadow-lg">
      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href={`/${store.slug}`} className="flex items-center">
            <div className="bg-white text-[#8B5CF6] px-4 py-2 rounded-full font-black text-2xl tracking-tight shadow-md hover:shadow-xl transition-shadow">
              BUBBLO
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link 
              href={`/${store.slug}`} 
              className="text-white hover:text-[#FBBF24] font-semibold text-lg transition-colors"
            >
              Shop
            </Link>
            
            {categories.length > 0 && (
              <div className="relative group">
                <button className="text-white hover:text-[#FBBF24] font-semibold text-lg transition-colors">
                  Categories
                </button>
                <div className="absolute top-full left-0 mt-2 w-56 bg-white shadow-2xl rounded-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/${store.slug}/category/${category.slug}`}
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-[#E9D5FF] hover:text-[#8B5CF6] font-medium transition-colors"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {brands.length > 0 && (
              <div className="relative group">
                <button className="text-white hover:text-[#FBBF24] font-semibold text-lg transition-colors">
                  Brands
                </button>
                <div className="absolute top-full left-0 mt-2 w-56 bg-white shadow-2xl rounded-lg py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  {brands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={`/${store.slug}/brand/${brand.slug}`}
                      className="block px-4 py-3 text-sm text-gray-700 hover:bg-[#E9D5FF] hover:text-[#8B5CF6] font-medium transition-colors"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <Link 
              href={`/${store.slug}`} 
              className="text-white hover:text-[#FBBF24] font-semibold text-lg transition-colors"
            >
              Offers
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">
            <Link href={`/${store.slug}/account/dashboard`}>
              <Button 
                variant="ghost" 
                size="sm"
                className="text-white hover:bg-white/20 hover:text-white"
              >
                <User className="h-5 w-5" />
              </Button>
            </Link>
            
            <Button 
              variant="ghost" 
              size="sm"
              className="text-white hover:bg-white/20 hover:text-white relative"
              onClick={() => router.push(`/${store.slug}/account/wishlist`)}
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FBBF24] text-[#581C87] text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </Button>

            <Button 
              variant="ghost" 
              size="sm"
              className="text-white hover:bg-white/20 hover:text-white relative"
              onClick={openCart}
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FBBF24] text-[#581C87] text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-bounce">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden text-white hover:bg-white/20"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-purple-700 border-t border-purple-500">
          <nav className="flex flex-col max-w-7xl mx-auto px-4 py-4">
            <Link 
              href={`/${store.slug}`}
              className="px-4 py-3 text-white hover:bg-[#7C3AED] rounded-lg font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop
            </Link>
            
            {categories.length > 0 && (
              <>
                <p className="px-4 pt-4 pb-2 text-sm font-bold text-purple-200 uppercase tracking-wide">
                  Categories
                </p>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/${store.slug}/category/${category.slug}`}
                    className="px-4 py-3 text-white hover:bg-[#7C3AED] rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {category.name}
                  </Link>
                ))}
              </>
            )}

            {brands.length > 0 && (
              <>
                <p className="px-4 pt-4 pb-2 text-sm font-bold text-purple-200 uppercase tracking-wide">
                  Brands
                </p>
                {brands.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/${store.slug}/brand/${brand.slug}`}
                    className="px-4 py-3 text-white hover:bg-[#7C3AED] rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {brand.name}
                  </Link>
                ))}
              </>
            )}

            <Link 
              href={`/${store.slug}`}
              className="px-4 py-3 text-white hover:bg-[#7C3AED] rounded-lg font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              Offers
            </Link>

            <div className="border-t border-purple-500 mt-4 pt-4 flex gap-2">
              <Link href={`/${store.slug}/account/login`} className="flex-1">
                <Button className="w-full bg-white text-[#8B5CF6] hover:bg-[#FEF3C7]">
                  Sign In
                </Button>
              </Link>
              <Link href={`/${store.slug}/account/register`} className="flex-1">
                <Button className="w-full bg-[#FBBF24] text-[#581C87] hover:bg-[#FCD34D]">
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

