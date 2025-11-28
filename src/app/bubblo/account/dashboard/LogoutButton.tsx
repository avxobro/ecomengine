'use client';

import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface LogoutButtonProps {
  storeSlug: string;
  iconOnly?: boolean;
}

export default function LogoutButton({ storeSlug, iconOnly = false }: LogoutButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/account/auth/logout', {
        method: 'POST',
      });

      if (response.ok) {
        window.location.href = `/${storeSlug}`;
      }
    } catch (error) {
      console.error('Logout error:', error);
      setLoading(false);
    }
  };

  if (iconOnly) {
    return (
      <Button
        onClick={handleLogout}
        disabled={loading}
        variant="ghost"
        size="lg"
        className="text-[#0F140A] hover:bg-[#FF4A5D] hover:text-white rounded-full p-1.5 md:p-3"
        title="Logout"
      >
        <LogOut className="h-7 w-7 md:h-10 md:w-10" strokeWidth={2} />
      </Button>
    );
  }

  return (
    <Button
      onClick={handleLogout}
      disabled={loading}
      variant="outline"
      className="text-red-600 hover:text-red-700 hover:bg-red-50"
    >
      <LogOut className="h-4 w-4 mr-2" />
      {loading ? 'Logging out...' : 'Logout'}
    </Button>
  );
}

