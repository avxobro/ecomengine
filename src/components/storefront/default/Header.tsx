'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Search, Menu, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';
import { useRouter } from 'next/navigation';

interface StorefrontHeaderProps {
  store: Store;
  categories: { id: string; name: string; slug: string }[];
  brands: { id: string; name: string; slug: string }[];
  basePath: string;
}

export default function Header({ store, categories, brands, basePath }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const router = useRouter();

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-gray-900 text-white py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-sm">
          <p>Welcome to {store.name}</p>
          <div className="flex gap-4">
            <Link href={link('/account/login')} className="hover:text-gray-300">
              Sign In
            </Link>
            <Link href={link('/account/register')} className="hover:text-gray-300">
              Register
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href={link('')} className="flex items-center">
            <h1 className="text-2xl font-bold text-gray-900">{store.name}</h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href={link('')} className="text-gray-700 hover:text-gray-900 font-medium">
              Home
            </Link>
            
            {categories.length > 0 && (
              <div className="relative group">
                <button className="text-gray-700 hover:text-gray-900 font-medium cursor-pointer">
                  Categories
                </button>
                <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-md py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={link(`/category/${category.slug}`)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {brands.length > 0 && (
              <div className="relative group">
                <button className="text-gray-700 hover:text-gray-900 font-medium cursor-pointer">
                  Brands
                </button>
                <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-md py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                  {brands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={link(`/brand/${brand.slug}`)}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              <Search className="h-5 w-5" />
            </Button>
            <Link href={link('/account/dashboard')}>
              <Button variant="ghost" size="sm">
                <User className="h-5 w-5" />
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="sm"
              className="relative"
              onClick={() => router.push(link('/account/wishlist'))}
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              className="relative"
              onClick={openCart}
            >
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t">
            <nav className="flex flex-col gap-2">
              <Link 
                href={link('')}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
              >
                Home
              </Link>
              
              {categories.length > 0 && (
                <>
                  <p className="px-4 text-sm font-semibold text-gray-500 mt-2">Categories</p>
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={link(`/category/${category.slug}`)}
                      className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {category.name}
                    </Link>
                  ))}
                </>
              )}

              {brands.length > 0 && (
                <>
                  <p className="px-4 text-sm font-semibold text-gray-500 mt-2">Brands</p>
                  {brands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={link(`/brand/${brand.slug}`)}
                      className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

