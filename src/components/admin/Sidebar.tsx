'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Store,
  Tag,
  Receipt,
  BarChart,
  LogOut,
  PercentCircle,
  PackageOpen,
  Mail,
  Briefcase,
  FileText,
  Repeat,
  Heart,
  Settings,
  ChevronDown,
  ChevronRight,
  Database,
  Banknote,
  Book
} from 'lucide-react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

type NavigationItem = {
  name: string;
  href?: string;
  icon: any;
  children?: { name: string; href: string; icon: any }[];
};

const navigation: NavigationItem[] = [
  { name: 'Dashboard', href: '/management/dashboard', icon: LayoutDashboard },
  { name: 'Orders', href: '/management/orders', icon: ShoppingCart },
  {
    name: 'Stock',
    icon: Database,
    children: [
      { name: 'Products', href: '/management/products', icon: Package },
      { name: 'Brands', href: '/management/brands', icon: Tag },
      { name: 'Categories', href: '/management/categories', icon: BarChart },
      { name: 'Discounts', href: '/management/discounts', icon: PercentCircle },
      { name: 'Inventory', href: '/management/inventory', icon: PackageOpen },
    ]
  },
  {
    name: 'Money',
    icon: Banknote,
    children: [
      { name: 'Payments', href: '/management/payments', icon: Receipt },
      { name: 'Subscriptions', href: '/management/subscriptions', icon: Repeat },
    ]
  },
  {
    name: 'People',
    icon: Users,
    children: [
      { name: 'Customers', href: '/management/customers', icon: Users },
      { name: 'Wholesale Leads', href: '/management/wholesale-leads', icon: Briefcase },
      { name: 'Wholesale Quotes', href: '/management/wholesale-quotes', icon: FileText },
      { name: 'Wholesale Invoices', href: '/management/wholesale-invoices', icon: Receipt },
      { name: 'Opt ins', href: '/management/subscribers', icon: Mail },
    ]
  },
  { name: 'Blogs', href: '/management/blogs', icon: FileText },
  {
    name: 'Settings',
    icon: Settings,
    children: [
      { name: 'Stores', href: '/management/stores', icon: Store },
      { name: 'Vat', href: '/management/vat', icon: Receipt },
      { name: 'Charities', href: '/management/charities', icon: Heart },
      { name: 'Docs', href: 'https://www.fairwaybrands.co.uk/manual/index.html', icon: Book },
    ]
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  // State to track which groups are open
  // Initialize based on current path to auto-open the relevant group
  const [openGroups, setOpenGroups] = useState<string[]>([]);

  useEffect(() => {
    // Check which group contains the current path and add it to openGroups on mount/path change
    const activeGroup = navigation.find(item =>
      item.children?.some(child => child.href === pathname)
    );
    if (activeGroup && !openGroups.includes(activeGroup.name)) {
      setOpenGroups(prev => [...prev, activeGroup.name]);
    }
  }, [pathname]);

  const toggleGroup = (name: string) => {
    setOpenGroups(prev =>
      prev.includes(name)
        ? prev.filter(n => n !== name)
        : [...prev, name]
    );
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/management/auth/logout', { method: 'POST' });
      window.location.href = '/management/login';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4 flex flex-col overflow-y-auto z-10">
      <div className="mb-8 px-2">
        <h1 className="text-2xl font-bold tracking-tight">Admin Panel</h1>
        <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider font-semibold">Fairway Brands</p>
      </div>

      <nav className="space-y-1 flex-1">
        {navigation.map((item) => {
          const Icon = item.icon;

          // Handle Single Link Items
          if (!item.children) {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href!}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          }

          // Handle Group Items (Accordion)
          const isOpen = openGroups.includes(item.name);
          // Check if any child is active to highlight the parent trigger if needed
          const isChildActive = item.children.some(child => child.href === pathname);

          return (
            <Collapsible
              key={item.name}
              open={isOpen}
              onOpenChange={() => toggleGroup(item.name)}
              className="space-y-1"
            >
              <CollapsibleTrigger
                className={`flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${isChildActive || isOpen
                  ? 'text-white bg-gray-800/50'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span>{item.name}</span>
                </div>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                )}
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-1">
                {item.children.map((child) => {
                  const isChildItemActive = pathname === child.href;
                  const ChildIcon = child.icon;
                  const isExternal = child.href.startsWith('http');

                  return (
                    <Link
                      key={child.name}
                      href={child.href}
                      target={isExternal ? '_blank' : undefined}
                      className={`flex items-center gap-3 pl-11 pr-3 py-2 rounded-lg transition-colors text-sm ${isChildItemActive
                        ? 'bg-blue-600/10 text-blue-400'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                        }`}
                    >
                      <ChildIcon className="h-4 w-4" />
                      <span>{child.name}</span>
                    </Link>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </nav>

      <div className="mt-6 pt-6 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors w-full text-sm font-medium"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
