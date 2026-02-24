'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FileText,
  Receipt,
  User,
  LogOut,
  ChevronRight
} from 'lucide-react';

interface WholesaleSidebarProps {
  customerName: string;
}

const navigation = [
  { name: 'Dashboard', href: '/wholesale/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/wholesale/dashboard/products', icon: Package },
  { name: 'Quotes', href: '/wholesale/dashboard/quotes', icon: FileText },
  { name: 'Invoices', href: '/wholesale/dashboard/invoices', icon: Receipt },
  { name: 'Account', href: '/wholesale/dashboard/account', icon: User },
];

export default function WholesaleSidebar({ customerName }: WholesaleSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/account/auth/logout');
    router.push('/wholesale/login');
  };

  return (
    <div className="w-64 bg-[#0a0a0a] border-r border-white/5 flex flex-col min-h-screen">
      {/* Header */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#FF4A5D] rounded-xl flex items-center justify-center">
            <Package className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Wholesale</h1>
            <p className="text-[10px] text-white/30 uppercase tracking-widest font-semibold">Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/wholesale/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-white/10 text-white shadow-lg'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-[#FF4A5D]' : ''}`} strokeWidth={2} />
                {item.name}
              </div>
              {isActive && <ChevronRight className="h-4 w-4 text-white/20" />}
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-white/5">
        <div className="mb-3 px-3">
          <p className="text-[10px] text-white/20 uppercase tracking-widest font-semibold">Signed in as</p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">{customerName}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white/30 hover:text-red-400 hover:bg-red-500/5 transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
