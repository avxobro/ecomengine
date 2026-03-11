'use client';

import Link from 'next/link';
import { Store } from '@/lib/types';
import { ShoppingCart, User, Heart, Menu, X, LogOut, ChevronDown, Sparkles } from 'lucide-react';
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
    <button
      onClick={handleLogout}
      disabled={loading}
      className="w-full h-16 bg-[#FF4A5D]/10 text-[#FF4A5D] hover:bg-[#FF4A5D] hover:text-white font-black uppercase italic rounded-2xl border border-[#FF4A5D]/20 transition-all flex items-center justify-center gap-3 active:scale-95"
    >
      <LogOut className="h-5 w-5" />
      {loading ? 'Wait...' : 'Logout'}
    </button>
  );
}

export default function Header({ store, categories, brands, basePath }: StorefrontHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { itemCount, openCart } = useCart();
  const { items: wishlistItems } = useWishlist();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const shopItems = [
    { name: 'All Flavours', href: '/category/get-your-bubblo', emoji: '🫧' },
    { name: 'Strawberry Lemonade', href: '/strawberry-lemonade', emoji: '🍓' },
    { name: 'Blue Raspberry', href: '/blue-raspberry', emoji: '🫐' },
    { name: 'Classic Cola', href: '/cola-sherbet', emoji: '🥤' },
    { name: 'Mango', href: '/mango', emoji: '🥭' },
    { name: 'Passion Fruit', href: '/passion-fruit', emoji: '🍍' },
  ];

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
    if (mobileMenuOpen) checkAuth();
  }, [mobileMenuOpen]);

  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <>
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="xl:hidden fixed inset-0 bg-black z-[100] animate-in slide-in-from-right duration-500 flex flex-col pt-6 h-screen">
          <div className="flex items-center justify-between px-6 mb-8">
            <Link href={link('')} onClick={() => setMobileMenuOpen(false)}>
              <img
                src="/images/content/bubblo-black-logo.png"
                alt="Bubblo"
                className="h-8 w-auto brightness-0 invert"
              />
            </Link>
            <button
              className="bg-[#93D1FD] text-black hover:bg-white p-2 rounded-xl transition-all active:scale-90"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-6 w-6" strokeWidth={3} />
            </button>
          </div>

          <div className="absolute inset-0 pointer-events-none opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF4A5D] rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#93D1FD] rounded-full blur-[100px]" />
          </div>

          <nav className="flex-1 overflow-y-auto px-8 py-4 relative z-10 scrollbar-hide">
            <div className="space-y-2 mb-10">
              {shopItems.map((item) => (
                <Link
                  key={item.href}
                  href={link(item.href)}
                  className="flex items-center justify-between py-4 border-b border-white/5 text-2xl font-black text-white hover:text-[#93D1FD] transition-colors uppercase italic bubblo-heading"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                  <span className="text-xl">{item.emoji}</span>
                </Link>
              ))}
            </div>

            <div className="space-y-5 pt-8">
              <Link
                href={link('/why-bubblo')}
                className="block text-xl font-black text-white/60 hover:text-white uppercase transition-colors italic"
                onClick={() => setMobileMenuOpen(false)}
              >
                Why Bubblo?
              </Link>
              <Link
                href={link('/blog')}
                className="block text-xl font-black text-white/60 hover:text-white uppercase transition-colors italic"
                onClick={() => setMobileMenuOpen(false)}
              >
                Journal
              </Link>
              <Link
                href={link('/wholesale')}
                className="block text-xl font-black text-white/60 hover:text-white uppercase transition-colors italic"
                onClick={() => setMobileMenuOpen(false)}
              >
                Wholesale
              </Link>
            </div>

            <div className="mt-12 pt-10 border-t border-white/10 pb-12">
              {isAuthenticated ? (
                <LogoutButtonInMenu storeSlug={store.slug} onClose={() => setMobileMenuOpen(false)} />
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <Link href={link('/account/login')} className="block" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full h-16 bg-white text-black font-black uppercase italic rounded-2xl transition-all active:scale-95 text-sm">Sign In</button>
                  </Link>
                  <Link href={link('/account/register')} className="block" onClick={() => setMobileMenuOpen(false)}>
                    <button className="w-full h-16 bg-[#FF4A5D] text-white font-black uppercase italic rounded-2xl transition-all active:scale-95 text-sm">Register</button>
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}

      <div className="fixed top-0 left-0 w-full z-50 font-alan">
        <MarqueeRibbon />
        <header
          className={`w-full transition-all duration-500 relative ${scrolled
            ? 'bg-[#000000]/90 backdrop-blur-xl py-3 shadow-[0_20px_40px_rgba(0,0,0,0.5)]'
            : 'bg-[#000000] py-6'
            }`}
        >
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          <div className="max-w-7xl mx-auto px-6 xl:px-10">
            <div className="flex items-center justify-between gap-8">
              {/* Logo */}
              <Link href={link('')} className="flex-shrink-0 group">
                <img
                  src="/images/content/bubblo-black-logo.png"
                  alt="Bubblo"
                  className="h-8 md:h-11 w-auto brightness-0 invert transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden xl:flex items-center gap-12 flex-1 justify-center">
                <DropdownMenu>
                  <DropdownMenuTrigger id="shop-trigger" className="text-white hover:text-[#93D1FD] font-black text-2xl transition-all bubblo-heading uppercase tracking-widest cursor-pointer flex items-center gap-2 focus:outline-none group">
                    Shop
                    <ChevronDown className="h-5 w-5 transition-transform group-data-[state=open]:rotate-180" strokeWidth={4} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-[#1a1f14] border border-white/10 rounded-[32px] p-3 shadow-3xl min-w-[280px] animate-in fade-in zoom-in-95 duration-200">
                    {shopItems.map((item) => (
                      <DropdownMenuItem key={item.href} asChild>
                        <Link
                          href={link(item.href)}
                          className="w-full text-lg font-black text-white/60 hover:text-white hover:bg-white/5 rounded-2xl px-5 py-4 cursor-pointer uppercase transition-all flex justify-between items-center group/item"
                        >
                          {item.name}
                          <span className="opacity-0 group-hover/item:opacity-100 transition-opacity text-xl">{item.emoji}</span>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Link
                  href={link('/why-bubblo')}
                  className="text-white hover:text-[#FF4A5D] font-black text-2xl transition-all bubblo-heading uppercase tracking-widest"
                >
                  Why Bubblo?
                </Link>

                <Link
                  href={link('/blog')}
                  className="text-white hover:text-[#93D1FD] font-black text-2xl transition-all bubblo-heading uppercase tracking-widest"
                >
                  Journal
                </Link>
              </nav>

              {/* Desktop Utils */}
              <div className="flex items-center gap-4 md:gap-8">
                <Link
                  href={link('/account/dashboard')}
                  className="text-white/60 hover:text-white transition-all hover:scale-110 active:scale-90"
                >
                  <User className="w-6 h-6 md:w-8 md:h-8" strokeWidth={2.5} />
                </Link>

                <Link
                  href={link('/account/wishlist')}
                  className="hidden md:block text-white/60 hover:text-[#FF4A5D] transition-all hover:scale-110 active:scale-90 relative"
                >
                  <Heart className="w-6 h-6 md:w-8 md:h-8" strokeWidth={2.5} />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -top-1 -right-2 bg-[#FF4A5D] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black animate-pulse">
                      {wishlistItems.length}
                    </span>
                  )}
                </Link>

                <button
                  onClick={openCart}
                  className="text-white/60 hover:text-[#93D1FD] transition-all hover:scale-110 active:scale-90 relative cursor-pointer outline-none"
                >
                  <ShoppingCart className="w-6 h-6 md:w-8 md:h-8" strokeWidth={2.5} />
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-2 bg-[#93D1FD] text-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black">
                      {itemCount}
                    </span>
                  )}
                </button>

                <button
                  className="xl:hidden bg-[#93D1FD] text-black hover:bg-white p-2 rounded-xl transition-all active:scale-90"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X className="h-6 w-6" strokeWidth={3} /> : <Menu className="h-6 w-6" strokeWidth={3} />}
                </button>
              </div>
            </div>
          </div>
        </header>
        {/* Spacer to prevent layout jump */}
        <div className={`${scrolled ? 'h-[1px]' : 'h-0'}`}></div>
      </div>
    </>
  );
}
