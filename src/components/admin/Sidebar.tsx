'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Store, 
  Tag, 
  Receipt, 
  BarChart, 
  Settings,
  LogOut,
  PercentCircle,
  PackageOpen,
  Mail,
  Briefcase,
  FileText,
  Repeat,
  Heart
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/management/dashboard', icon: LayoutDashboard },
  { name: 'Stores', href: '/management/stores', icon: Store },
  { name: 'Products', href: '/management/products', icon: Package },
  { name: 'Brands', href: '/management/brands', icon: Tag },
  { name: 'Categories', href: '/management/categories', icon: BarChart },
  { name: 'Orders', href: '/management/orders', icon: ShoppingCart },
  { name: 'Customers', href: '/management/customers', icon: Users },
  { name: 'Subscribers', href: '/management/subscribers', icon: Mail },
  { name: 'Wholesale', href: '/management/wholesale-leads', icon: Briefcase },
  { name: 'Blogs', href: '/management/blogs', icon: FileText },
  { name: 'Payments', href: '/management/payments', icon: Receipt },
  { name: 'Inventory', href: '/management/inventory', icon: PackageOpen },
  { name: 'Discounts', href: '/management/discounts', icon: PercentCircle },
  { name: 'Subscriptions', href: '/management/subscription-plans', icon: Repeat },
  { name: 'Charities', href: '/management/charities', icon: Heart },
  { name: 'VAT Management', href: '/management/vat', icon: Receipt },
  { name: 'Settings', href: '/management/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/management/auth/logout', { method: 'POST' });
      window.location.href = '/management/login';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
        <p className="text-sm text-gray-400">Multi-Storefront</p>
      </div>
      
      <nav className="space-y-1 flex-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-300 hover:bg-gray-800 hover:text-white transition-colors w-full"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

