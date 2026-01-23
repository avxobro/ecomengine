'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, 
  ShoppingCart, 
  Package, 
  FileText, 
  User, 
  LogOut 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WholesaleSidebarProps {
  customerName: string;
}

const navigation = [
  { name: 'Dashboard', href: '/wholesale/dashboard', icon: Home },
  { name: 'Products', href: '/wholesale/products', icon: Package },
  { name: 'Orders', href: '/wholesale/orders', icon: ShoppingCart },
  { name: 'Invoices', href: '/wholesale/invoices', icon: FileText },
  { name: 'Account', href: '/wholesale/account', icon: User },
];

export default function WholesaleSidebar({ customerName }: WholesaleSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/account/auth/logout');
    router.push('/wholesale/login');
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">Wholesale</h1>
        <p className="text-sm text-gray-600 mt-1">Portal</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                ${isActive 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-200">
        <div className="mb-3 px-4">
          <p className="text-xs text-gray-500">Signed in as</p>
          <p className="text-sm font-medium text-gray-900 truncate">{customerName}</p>
        </div>
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full justify-start"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
