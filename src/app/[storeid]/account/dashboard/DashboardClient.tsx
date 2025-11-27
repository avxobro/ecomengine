'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import OrderDetailsModal from '@/components/storefront/bubblo/OrderDetailsModal';
import { Eye, LogOut } from 'lucide-react';

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  shipping_address?: any;
  items?: any[];
}

interface DashboardClientProps {
  customer: {
    id: string;
    email: string;
    name: string;
    phone?: string;
    created_at: string;
  };
  orders: Order[];
  storeSlug: string;
  storeName: string;
}

export default function DashboardClient({ customer, orders, storeSlug, storeName }: DashboardClientProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const router = useRouter();

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const fetchOrderItems = async (orderId: string) => {
    const response = await fetch(`/api/orders/${orderId}/items`);
    if (!response.ok) {
      throw new Error('Failed to fetch order items');
    }
    return response.json();
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      const response = await fetch('/api/account/auth/logout', {
        method: 'POST',
      });

      if (response.ok) {
        router.push(`/${storeSlug}`);
        router.refresh();
      }
    } catch (error) {
      console.error('Logout error:', error);
      setLogoutLoading(false);
    }
  };

  return (
    <>
      <div className="bg-[#8BD2FC]">
        {/* Hero Section */}
        <div className="bg-[#FFEE3E] py-12 text-center border-b-4 border-[#0F140A]">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-2 uppercase font-zalando">My Account</h1>
            <p className="text-xl font-bold text-[#0F140A]">Welcome back, {customer.name}! 🫧</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Top Section - Account Details and Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
            {/* Account Details */}
            <div className="bg-white p-10 rounded-2xl shadow-xl border-4 border-[#FFEE3E]">
              <h2 className="text-2xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Account Details</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Name</p>
                  <p className="text-lg font-black text-[#0F140A]">{customer.name}</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Email</p>
                  <p className="text-lg font-black text-[#0F140A] break-words">{customer.email}</p>
                </div>
                {customer.phone && (
                  <div>
                    <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Phone</p>
                    <p className="text-lg font-black text-[#0F140A]">{customer.phone}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-[#0F140A] mb-1 uppercase">Member Since</p>
                  <p className="text-lg font-black text-[#0F140A]">
                    {new Date(customer.created_at).toLocaleDateString('en-GB', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-10 rounded-2xl shadow-xl border-4 border-[#FF4A5D]">
              <h2 className="text-2xl font-black text-[#0F140A] mb-6 uppercase font-zalando">Quick Actions</h2>
              <div className="flex flex-col gap-6">
                <Link href={`/${storeSlug}`} className="w-full">
                  <Button className="w-full bg-[#8BD2FC] hover:bg-[#0F140A] text-[#0F140A] hover:text-white font-black uppercase py-6">
                    Continue Shopping
                  </Button>
                </Link>
                <Link href={`/${storeSlug}/account/wishlist`} className="w-full">
                  <Button className="w-full bg-[#FFEE3E] hover:bg-[#FF4A5D] text-[#0F140A] hover:text-white font-black uppercase py-6">
                    My Wishlist
                  </Button>
                </Link>
                <Button
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-black uppercase py-6"
                >
                  <LogOut className="h-5 w-5 mr-2" />
                  {logoutLoading ? 'Logging out...' : 'Logout'}
                </Button>
              </div>
            </div>
          </div>

          {/* Orders Section - Full Width */}
          <div className="bg-white p-10 rounded-2xl shadow-xl border-4 border-[#8BD2FC]">
            <h2 className="text-2xl font-black text-[#0F140A] mb-6 uppercase font-zalando">My Orders</h2>
            {orders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-lg font-bold text-[#0F140A] mb-4">No orders yet from {storeName}</p>
                <Link href={`/${storeSlug}`}>
                  <Button className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black uppercase">
                    Start Shopping
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order: Order) => (
                  <div key={order.id} className="bg-[#FFEE3E] p-4 rounded-xl border-2 border-[#0F140A] hover:shadow-lg transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-base font-black text-[#0F140A] uppercase mb-1">#{order.order_number}</p>
                        <p className="text-sm font-bold text-[#0F140A]">
                          {new Date(order.created_at).toLocaleDateString('en-GB', { 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })} • £{parseFloat(order.total_amount.toString()).toFixed(2)}
                        </p>
                        <p className="text-sm font-bold text-[#FF4A5D] uppercase mt-1">{order.status}</p>
                      </div>
                      <Button
                        onClick={() => handleViewOrder(order)}
                        className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white p-3 h-auto w-full md:w-auto md:ml-4"
                        size="sm"
                      >
                        <Eye className="h-5 w-5 mr-2" />
                        View Order
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedOrder(null);
          }}
          onFetchItems={fetchOrderItems}
        />
      )}
    </>
  );
}

