'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Call the logout API endpoint
    fetch('/api/account/auth/logout', {
      method: 'POST',
    }).then(() => {
      // Redirect to homepage after logout
      router.push('/bubblo');
    }).catch(() => {
      // Even if API fails, redirect to homepage
      router.push('/bubblo');
    });
  }, [router]);

  return (
    <div className="min-h-screen bg-[#8BD2FC] flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🫧</div>
        <h1 className="text-2xl font-black text-[#0F140A] mb-2">Logging you out...</h1>
        <p className="text-[#0F140A]">Please wait while we sign you out.</p>
      </div>
    </div>
  );
}