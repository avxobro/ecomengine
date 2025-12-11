'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    const performLogout = async () => {
      try {
        // Clear local storage and session storage
        localStorage.clear();
        sessionStorage.clear();
        
        // Call the logout API endpoint
        await fetch('/api/account/auth/logout', {
          method: 'POST',
        });
        
        // Force clear any remaining auth state for both domains
        const domains = ['.drinkbubblo.com', '.drinkfonzo.com', ''];
        domains.forEach(domain => {
          const domainStr = domain ? `; domain=${domain}` : '';
          document.cookie = `customer-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/${domainStr}`;
          document.cookie = `admin-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/${domainStr}`;
        });
        
        // Determine which store to redirect to based on current domain
        const hostname = window.location.hostname.toLowerCase();
        let storeSlug = 'fonzo';
        
        if (hostname.includes('bubblo') || hostname.includes('drinkbubblo')) {
          storeSlug = 'bubblo';
        }
        
        // Small delay to ensure cookies are cleared
        setTimeout(() => {
          // Force reload to clear any cached auth state
          window.location.href = `/${storeSlug}`;
        }, 500);
        
      } catch (error) {
        console.error('Logout error:', error);
        // Even if API fails, redirect to homepage
        const hostname = window.location.hostname.toLowerCase();
        const storeSlug = hostname.includes('bubblo') ? 'bubblo' : 'fonzo';
        window.location.href = `/${storeSlug}`;
      }
    };

    performLogout();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#8BD2FC] flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🫧</div>
        <h1 className="text-2xl font-black text-[#0F140A] mb-2">Logging you out...</h1>
        <p className="text-[#0F140A]">Clearing your session and redirecting...</p>
        <div className="mt-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0F140A] mx-auto"></div>
        </div>
      </div>
    </div>
  );
}