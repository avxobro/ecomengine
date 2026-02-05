'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Heart, Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';
import { useRouter } from 'next/navigation';
import MarqueeRibbon from './MarqueeRibbon';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
      className="w-full bg-red-600 hover:bg-red-700 text-white font-black uppercase cursor-pointer"
    >
      <LogOut className="h-5 w-5 mr-2" />
      {loading ? 'Logging out...' : 'Logout'}
    </Button>
  );
}

export default function Header({ store, categories, brands, basePath }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { itemCount, openCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const router = useRouter();

  const shopItems = [
    { name: 'All Flavours', href: '/category/get-your-bubblo' },
    { name: 'Strawberry Lemonade', href: '/strawberry-lemonade' },
    { name: 'Blue Raspberry', href: '/blue-raspberry' },
    { name: 'Classic Cola', href: '/cola-sherbet' },
    { name: 'Mango', href: '/mango' },
    { name: 'Orange & Passionfruit', href: '/passion-fruit' },
  ];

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
    <>
      <MarqueeRibbon />
      <header className="bg-[#FF4A5D] sticky top-0 z-50 shadow-lg font-alan transition-all duration-300">
        {/* Main Header - Contained */}
        <div className="max-w-7xl mx-auto px-4 xl:px-8 py-5">
          <div className="flex items-center justify-between gap-4 xl:gap-6">
            {/* LEFT - Logo */}
            <Link href={link('')} className="flex items-center flex-shrink-0 cursor-pointer">
              <img
                src="/images/content/bubblo-black-logo.png"
                alt="Bubblo"
                className="h-10 xl:h-12 w-auto hover:scale-105 transition-transform brightness-0 invert"
              />
            </Link>

            {/* MIDDLE - Navigation Menu */}
            <nav className="hidden xl:flex items-center gap-6 flex-1 justify-center">
              <DropdownMenu>
                <DropdownMenuTrigger className="text-white hover:text-[#E8E6FF] font-black text-2xl transition-colors bubblo-heading uppercase tracking-wide cursor-pointer flex items-center gap-1 focus:outline-none">
                  Shop <ChevronDown className="h-6 w-6" strokeWidth={3} />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white border-4 border-[#0F140A] rounded-2xl p-2 shadow-xl min-w-[250px]">
                  {shopItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        href={link(item.href)}
                        className="w-full text-lg font-bold text-[#0F140A] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] rounded-xl px-4 py-3 cursor-pointer uppercase transition-colors"
                      >
                        {item.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                href={link('/why-bubblo')}
                className="text-white hover:text-[#E8E6FF] font-black text-2xl transition-colors bubblo-heading uppercase tracking-wide cursor-pointer"
              >
                Why Bubblo?
              </Link>

              <Link
                href={link('/blog')}
                className="text-white hover:text-[#E8E6FF] font-black text-2xl transition-colors bubblo-heading uppercase tracking-wide cursor-pointer"
              >
                Blog
              </Link>

              <Link
                href={link('/wholesale')}
                className="text-white hover:text-[#E8E6FF] font-black text-2xl transition-colors bubblo-heading uppercase tracking-wide cursor-pointer"
              >
                Wholesale
              </Link>
            </nav>

            {/* RIGHT - Account, Favorites, Cart */}
            <div className="flex items-center gap-1 xl:gap-2 justify-end">
              <Link href={link('/account/dashboard')} className="cursor-pointer">
                <Button
                  variant="ghost"
                  size="lg"
                  className="bg-white text-[#FF4A5D] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] rounded-[5px] p-1.5 xl:p-3 cursor-pointer"
                  title="Account"
                >
                  <User className="h-7 w-7 xl:h-10 xl:w-10" strokeWidth={2} />
                </Button>
              </Link>

              <Button
                variant="ghost"
                size="lg"
                className="hidden xl:flex bg-white text-[#FF4A5D] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] relative rounded-[5px] p-3 cursor-pointer"
                onClick={() => router.push(link('/account/wishlist'))}
                title="Favorites"
              >
                <Heart className="h-10 w-10" strokeWidth={2} />
                {wishlistItems.length > 0 && (
                  <span className="absolute top-0 right-0 bg-[#FF4A5D] text-white text-sm w-6 h-6 rounded-full flex items-center justify-center font-black border-2 border-[#E8E6FF]">
                    {wishlistItems.length}
                  </span>
                )}
              </Button>

              <Button
                variant="ghost"
                size="lg"
                className="bg-white text-[#FF4A5D] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] relative rounded-[5px] p-1.5 xl:p-3 cursor-pointer"
                onClick={openCart}
                title="Cart"
              >
                <ShoppingCart className="h-7 w-7 xl:h-10 xl:w-10" strokeWidth={2} />
                {itemCount > 0 && (
                  <span className="absolute top-0 right-0 bg-[#FF4A5D] text-white text-xs xl:text-sm w-5 h-5 xl:w-6 xl:h-6 rounded-full flex items-center justify-center font-black animate-bounce border-2 border-[#E8E6FF]">
                    {itemCount}
                  </span>
                )}
              </Button>

              {/* Mobile Menu Button - Keeping original style or should I change it too? explicit request only mentioned account wishlist and cart */}
              <Button
                variant="ghost"
                size="lg"
                className="xl:hidden bg-[#E8E6FF] text-[#FF4A5D] hover:bg-white hover:text-[#FF4A5D] rounded-[5px] p-1.5 cursor-pointer"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-[#FFFFFF] border-t border-[#0F140A]/10 max-h-[calc(100vh-80px)] overflow-y-auto">
            <nav className="flex flex-col px-8 py-4">
              <div className="mb-2">
                <p className="px-4 py-2 text-[#0F140A]/50 font-black uppercase text-sm">Shop</p>
                {shopItems.map((item) => (
                  <Link
                    key={item.href}
                    href={link(item.href)}
                    className="block px-4 py-3 text-[#0F140A] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] rounded-lg font-black bubblo-heading uppercase cursor-pointer"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>

              <div className="h-px bg-[#0F140A]/10 my-2" />

              <Link
                href={link('/why-bubblo')}
                className="px-4 py-3 text-[#0F140A] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] rounded-lg font-black bubblo-heading uppercase cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
              >
                Why Bubblo?
              </Link>

              <Link
                href={link('/blog')}
                className="px-4 py-3 text-[#0F140A] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] rounded-lg font-black bubblo-heading uppercase cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
              >
                Blog
              </Link>

              <Link
                href={link('/wholesale')}
                className="px-4 py-3 text-[#0F140A] hover:bg-[#E8E6FF] hover:text-[#FF4A5D] rounded-lg font-black bubblo-heading uppercase cursor-pointer"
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
                    <Link href={link('/account/login')} className="flex-1 cursor-pointer" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#0F140A] text-white hover:bg-[#E8E6FF] hover:text-[#FF4A5D] font-black cursor-pointer">
                        Sign In
                      </Button>
                    </Link>
                    <Link href={link('/account/register')} className="flex-1 cursor-pointer" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#FF4A5D] text-white hover:bg-[#E8E6FF] hover:text-[#FF4A5D] font-black cursor-pointer">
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
    </>
  );
}

