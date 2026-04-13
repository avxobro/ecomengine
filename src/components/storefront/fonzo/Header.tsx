'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Heart, Menu, X, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';
import { useRouter } from 'next/navigation';

interface StorefrontHeaderProps {
  store: Store;
  categories: { id: string; name: string; slug: string }[];
  brands: { id: string; name: string; slug: string }[];
  basePath: string;
}

function LogoutButtonInMenu({ storeSlug, onClose }: { storeSlug: string; onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/account/auth/logout', {
        method: 'POST',
      });

      if (response.ok) {
        onClose();
        router.push(`/${storeSlug}`);
        router.refresh();
      }
    } catch (error) {
      console.error('Logout error:', error);
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleLogout}
      disabled={loading}
      className="w-full bg-red-600 hover:bg-red-700 text-white font-black uppercase"
    >
      <LogOut className="h-5 w-5 mr-2" />
      {loading ? 'Logging out...' : 'Logout'}
    </Button>
  );
}

export default function Header({ store, categories, brands, basePath }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { itemCount, openCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const router = useRouter();

  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'drinks';

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/account/auth/check');
        const data = await response.json();
        setIsAuthenticated(data.authenticated || false);
      } catch (error) {
        setIsAuthenticated(false);
      }
    };

    checkAuth();
    if (mobileMenuOpen) {
      checkAuth();
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-[#0066CC]'}`}>
      {/* Top bar */}
      <div className={`text-center py-2 text-xs font-bold tracking-widest uppercase fonzo-font ${scrolled ? 'bg-[#0066CC] text-white' : 'bg-[#004999] text-white'}`}>
        Zero Sugar. Big Flavour. Free Delivery on Orders Over &pound;20
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 xl:px-8 py-4">
        <div className="flex items-center justify-between gap-4 xl:gap-6">
          {/* Logo */}
          <Link href={link('')} className="flex items-center flex-shrink-0">
            <div className={`font-black text-2xl xl:text-4xl tracking-tight hover:scale-105 transition-transform fonzo-heading ${scrolled ? 'text-[#0066CC]' : 'text-white'}`}>
              FONZO
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden xl:flex items-center gap-8 flex-1 justify-center">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className={`font-bold text-sm transition-colors fonzo-font uppercase tracking-wider ${scrolled ? 'text-gray-800 hover:text-[#0066CC]' : 'text-white/90 hover:text-white'}`}
            >
              Shop
            </Link>
            <Link
              href={link('/why-fonzo')}
              className={`font-bold text-sm transition-colors fonzo-font uppercase tracking-wider ${scrolled ? 'text-gray-800 hover:text-[#0066CC]' : 'text-white/90 hover:text-white'}`}
            >
              Why Fonzo?
            </Link>
            <Link
              href={link('/wholesale')}
              className={`font-bold text-sm transition-colors fonzo-font uppercase tracking-wider ${scrolled ? 'text-gray-800 hover:text-[#0066CC]' : 'text-white/90 hover:text-white'}`}
            >
              Wholesale
            </Link>
            <Link
              href={link('/contact')}
              className={`font-bold text-sm transition-colors fonzo-font uppercase tracking-wider ${scrolled ? 'text-gray-800 hover:text-[#0066CC]' : 'text-white/90 hover:text-white'}`}
            >
              Contact
            </Link>
          </nav>

          {/* Right - Account, Wishlist, Cart */}
          <div className="flex items-center gap-1 xl:gap-2 justify-end">
            <Link href={link('/account/dashboard')}>
              <Button
                variant="ghost"
                size="lg"
                className={`rounded-full p-1.5 xl:p-3 ${scrolled ? 'text-gray-800 hover:bg-[#0066CC]/10 hover:text-[#0066CC]' : 'text-white hover:bg-white/10'}`}
                title="Account"
              >
                <User className="h-6 w-6 xl:h-7 xl:w-7" strokeWidth={2} />
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="lg"
              className={`hidden xl:flex relative rounded-full p-3 ${scrolled ? 'text-gray-800 hover:bg-[#0066CC]/10 hover:text-[#0066CC]' : 'text-white hover:bg-white/10'}`}
              onClick={() => router.push(link('/account/wishlist'))}
              title="Favourites"
            >
              <Heart className="h-7 w-7" strokeWidth={2} />
              {wishlistItems.length > 0 && (
                <span className="absolute top-0 right-0 bg-[#FFD000] text-[#0066CC] text-xs w-5 h-5 rounded-full flex items-center justify-center font-black">
                  {wishlistItems.length}
                </span>
              )}
            </Button>

            <Button
              variant="ghost"
              size="lg"
              className={`relative rounded-full p-1.5 xl:p-3 ${scrolled ? 'text-gray-800 hover:bg-[#0066CC]/10 hover:text-[#0066CC]' : 'text-white hover:bg-white/10'}`}
              onClick={openCart}
              title="Cart"
            >
              <ShoppingCart className="h-6 w-6 xl:h-7 xl:w-7" strokeWidth={2} />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#FFD000] text-[#0066CC] text-xs w-5 h-5 xl:w-5 xl:h-5 rounded-full flex items-center justify-center font-black animate-bounce">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="lg"
              className={`xl:hidden rounded-full p-1.5 ${scrolled ? 'text-gray-800 hover:bg-[#0066CC]/10' : 'text-white hover:bg-white/10'}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-gray-100">
          <nav className="flex flex-col px-8 py-4">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className="px-4 py-3 text-gray-800 hover:bg-[#0066CC] hover:text-white rounded-lg font-bold fonzo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop
            </Link>
            <Link
              href={link('/why-fonzo')}
              className="px-4 py-3 text-gray-800 hover:bg-[#0066CC] hover:text-white rounded-lg font-bold fonzo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Why Fonzo?
            </Link>
            <Link
              href={link('/wholesale')}
              className="px-4 py-3 text-gray-800 hover:bg-[#0066CC] hover:text-white rounded-lg font-bold fonzo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Wholesale
            </Link>
            <Link
              href={link('/contact')}
              className="px-4 py-3 text-gray-800 hover:bg-[#0066CC] hover:text-white rounded-lg font-bold fonzo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>

            <div className="border-t border-gray-100 mt-4 pt-4">
              {isAuthenticated ? (
                <LogoutButtonInMenu storeSlug={store.slug} onClose={() => setMobileMenuOpen(false)} />
              ) : (
                <div className="flex gap-2">
                  <Link href={link('/account/login')} className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-[#0066CC] text-white hover:bg-[#004999] font-bold">
                      Sign In
                    </Button>
                  </Link>
                  <Link href={link('/account/register')} className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-[#FFD000] text-[#0066CC] hover:bg-[#FFD000]/90 font-bold">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
