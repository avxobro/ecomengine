'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Heart, Menu, X, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';
import { useRouter } from 'next/navigation';
import MarqueeRibbon from './MarqueeRibbon';

interface StorefrontHeaderProps {
  store: Store;
  categories: { id: string; name: string; slug: string }[];
  brands: { id: string; name: string; slug: string }[];
  basePath: string; // "" for custom domains, "/bubblo" for localhost
}

// Logout button component for mobile menu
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

interface StorefrontHeaderProps {
  store: Store;
  categories: { id: string; name: string; slug: string }[];
  brands: { id: string; name: string; slug: string }[];
  basePath: string; // "" for custom domains, "/bubblo" for localhost
}

export default function Header({ store, categories, brands, basePath }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { itemCount, openCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const router = useRouter();

  // Get first category slug dynamically
  const firstCategorySlug = categories.length > 0 ? categories[0].slug : 'drinks';

  // Check if user is authenticated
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
    // Re-check when mobile menu opens/closes
    if (mobileMenuOpen) {
      checkAuth();
    }
  }, [mobileMenuOpen]);

  // Helper to create links - uses "/" for home on custom domains
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <header className="bg-[#FFEE3E] sticky top-0 z-50 shadow-lg">
      {/* Marquee Ribbon */}
      <MarqueeRibbon />
      
      {/* Main Header - Full Width, Edge to Edge */}
      <div className="w-full pl-4 pr-2 xl:px-8 py-5">
        <div className="flex items-center justify-between gap-2 xl:gap-4">
          {/* LEFT - Navigation Menu */}
          <nav className="hidden xl:flex items-center gap-6 flex-1">
            <Link 
              href={link(`/category/${firstCategorySlug}`)} 
              className="text-[#0F140A] hover:text-[#FF4A5D] font-black text-base transition-colors bubblo-font uppercase tracking-wide"
            >
              Shop
            </Link>
            
            <Link 
              href={link('/why-bubblo')} 
              className="text-[#0F140A] hover:text-[#FF4A5D] font-black text-base transition-colors bubblo-font uppercase tracking-wide"
            >
              Why Bubblo?
            </Link>
            
            <Link 
              href={link('/blog')} 
              className="text-[#0F140A] hover:text-[#FF4A5D] font-black text-base transition-colors bubblo-font uppercase tracking-wide"
            >
              Blog
            </Link>
            
            <Link 
              href={link('/wholesale')} 
              className="text-[#0F140A] hover:text-[#FF4A5D] font-black text-base transition-colors bubblo-font uppercase tracking-wide"
            >
              Wholesale
            </Link>
          </nav>

          {/* CENTER - Logo */}
          <Link href={link('')} className="flex items-center justify-center flex-shrink-0 xl:absolute xl:left-1/2 xl:-translate-x-1/2">
            <div className="text-[#0F140A] font-black text-3xl xl:text-4xl tracking-tighter hover:scale-105 transition-transform bubblo-heading">
              BUBBLO
            </div>
          </Link>

          {/* RIGHT - Account, Favorites, Cart */}
          <div className="flex items-center gap-0.5 xl:gap-1 justify-end">
            <Link href={link('/account/dashboard')}>
              <Button 
                variant="ghost" 
                size="lg"
                className="text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-full p-1.5 xl:p-3"
                title="Account"
              >
                <User className="h-7 w-7 xl:h-10 xl:w-10" strokeWidth={2} />
              </Button>
            </Link>
            
            <Button 
              variant="ghost" 
              size="lg"
              className="hidden xl:flex text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white relative rounded-full p-3"
              onClick={() => router.push(link('/account/wishlist'))}
              title="Favorites"
            >
              <Heart className="h-10 w-10" strokeWidth={2} />
              {wishlistItems.length > 0 && (
                <span className="absolute top-0 right-0 bg-[#FF4A5D] text-white text-sm w-6 h-6 rounded-full flex items-center justify-center font-black">
                  {wishlistItems.length}
                </span>
              )}
            </Button>

            <Button 
              variant="ghost" 
              size="lg"
              className="text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white relative rounded-full p-1.5 xl:p-3"
              onClick={openCart}
              title="Cart"
            >
              <ShoppingCart className="h-7 w-7 xl:h-10 xl:w-10" strokeWidth={2} />
              {itemCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#FF4A5D] text-white text-xs xl:text-sm w-5 h-5 xl:w-6 xl:h-6 rounded-full flex items-center justify-center font-black animate-bounce">
                  {itemCount}
                </span>
              )}
            </Button>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="lg"
              className="xl:hidden text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-full p-1.5"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#8BD2FC] border-t border-[#0F140A]/10">
          <nav className="flex flex-col px-8 py-4">
            <Link 
              href={link(`/category/${firstCategorySlug}`)}
              className="px-4 py-3 text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-lg font-black bubblo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop
            </Link>
            
            <Link 
              href={link('/why-bubblo')}
              className="px-4 py-3 text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-lg font-black bubblo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Why Bubblo?
            </Link>
            
            <Link 
              href={link('/blog')}
              className="px-4 py-3 text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-lg font-black bubblo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Blog
            </Link>
            
            <Link 
              href={link('/wholesale')}
              className="px-4 py-3 text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-lg font-black bubblo-font uppercase"
              onClick={() => setMobileMenuOpen(false)}
            >
              Wholesale
            </Link>

            {/* Sign In/Register or Logout */}
            <div className="border-t border-[#0F140A]/10 mt-4 pt-4">
              {isAuthenticated ? (
                <LogoutButtonInMenu storeSlug={store.slug} onClose={() => setMobileMenuOpen(false)} />
              ) : (
                <div className="flex gap-2">
                  <Link href={link('/account/login')} className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-[#0F140A] text-white hover:bg-[#FF4A5D] font-black">
                      Sign In
                    </Button>
                  </Link>
                  <Link href={link('/account/register')} className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full bg-[#FF4A5D] text-white hover:bg-[#0F140A] font-black">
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

