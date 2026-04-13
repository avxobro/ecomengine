'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import OrderDetailsModal from '@/components/storefront/fonzo/OrderDetailsModal';
import { Eye, LogOut, X, Package, RefreshCw, ArrowRight, User, Mail, Calendar, CreditCard, ShoppingBag, Heart } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Order {
  id: string;
  order_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  shipping_address?: any;
  items?: any[];
  is_subscription_order?: boolean;
  subscription_id?: string;
}

interface Subscription {
  id: string;
  status: string;
  quantity: number;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  cancelled_at?: string;
  created_at: string;
  plan_name: string;
  pack_size: number;
  interval_days: number;
  price: number;
  product_name: string;
  product_slug: string;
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
  subscriptions: Subscription[];
  storeSlug: string;
  storeName: string;
}

export default function DashboardClient({ customer, orders, subscriptions, storeSlug, storeName }: DashboardClientProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [subscriptionAction, setSubscriptionAction] = useState<{ id: string; action: string } | null>(null);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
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

  const handleSubscriptionAction = (subscriptionId: string, action: string) => {
    setSubscriptionAction({ id: subscriptionId, action });
    setIsActionDialogOpen(true);
  };

  const confirmSubscriptionAction = async () => {
    if (!subscriptionAction) return;

    setActionLoading(true);
    try {
      const endpoint = `/api/subscriptions/${subscriptionAction.id}/${subscriptionAction.action}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: subscriptionAction.action === 'cancel'
          ? JSON.stringify({ cancelImmediately: false })
          : undefined,
      });

      if (response.ok) {
        router.refresh();
        setIsActionDialogOpen(false);
        setSubscriptionAction(null);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to perform action');
      }
    } catch (error) {
      console.error('Subscription action error:', error);
      alert('An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string, cancelAtPeriodEnd: boolean) => {
    if (cancelAtPeriodEnd) {
      return <span className="bg-red-50 text-red-600 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-red-200">Cancelling</span>;
    }
    switch (status) {
      case 'active':
        return <span className="bg-blue-50 text-[#0066CC] px-4 py-1 rounded-full text-[10px] font-black uppercase border border-blue-200">Active</span>;
      case 'paused':
        return <span className="bg-gray-100 text-gray-500 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-gray-200">Paused</span>;
      case 'cancelled':
        return <span className="bg-gray-100 text-gray-500 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-gray-200 line-through">Cancelled</span>;
      default:
        return <span className="bg-gray-100 text-gray-500 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-gray-200">{status}</span>;
    }
  };

  return (
    <div className="bg-white min-h-screen text-[#1a1a2e] overflow-x-hidden">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#002244]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="text-[#FFD000] font-black uppercase tracking-[0.4em] text-sm block">Dashboard</span>
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none fonzo-heading uppercase">
            My <span className="text-[#FFD000]">Account</span>
          </h1>
          <p className="text-white/60 text-xl font-black tracking-widest uppercase max-w-2xl mx-auto">
            Welcome back, {customer.name}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 relative z-10">
        {/* Top Grid - Profile + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-20">
          {/* Profile Details */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-[48px] p-10 md:p-14 shadow-lg relative overflow-hidden group">
            <div className="flex items-center gap-6 mb-12">
              <div className="bg-[#F0F2F5] p-5 rounded-2xl">
                <User className="h-8 w-8 text-[#0066CC]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black text-[#1a1a2e] uppercase fonzo-heading">Profile <span className="text-[#0066CC]">Details</span></h2>
            </div>

            <div className="grid md:grid-cols-2 gap-10 md:gap-20">
              <div className="space-y-8">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] block mb-2">Name</label>
                  <p className="text-2xl font-black text-[#1a1a2e] uppercase tracking-tighter">{customer.name}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] block mb-2">Email</label>
                  <p className="text-xl font-black text-gray-600 tracking-tighter">{customer.email}</p>
                </div>
              </div>
              <div className="space-y-8">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] block mb-2">Phone Number</label>
                  <p className="text-xl font-black text-gray-600 tracking-tighter">{customer.phone || 'NOT PROVIDED'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] block mb-2">Member Since</label>
                  <div className="flex items-center gap-3 text-xl font-black text-[#1a1a2e] tracking-tighter">
                    <Calendar className="h-5 w-5 text-[#0066CC]" />
                    {new Date(customer.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-[#F0F2F5] border border-gray-200 rounded-[48px] p-10 md:p-12 shadow-lg">
            <h2 className="text-2xl font-black text-gray-400 mb-8 uppercase tracking-widest text-center">Quick Links</h2>
            <div className="space-y-6">
              <Link href={`/${storeSlug}`} className="block">
                <button className="w-full h-16 bg-[#0066CC] text-white hover:bg-[#004999] font-black rounded-2xl transition-all uppercase flex items-center justify-center gap-3 shadow-md active:scale-95 group">
                  Continue Shopping
                  <ShoppingBag className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </button>
              </Link>
              <Link href={`/${storeSlug}/account/wishlist`} className="block">
                <button className="w-full h-16 bg-white text-[#1a1a2e] hover:bg-[#FFD000] font-black rounded-2xl border border-gray-200 transition-all uppercase flex items-center justify-center gap-3 shadow-md active:scale-95 group">
                  My Wishlist
                  <Heart className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </button>
              </Link>
              <button
                onClick={handleLogout}
                disabled={logoutLoading}
                className="w-full h-16 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white font-black rounded-2xl transition-all uppercase border border-red-200 flex items-center justify-center gap-3 active:scale-95"
              >
                <LogOut className="h-5 w-5" />
                {logoutLoading ? 'Logging out...' : 'Logout'}
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Content - Subscriptions & Orders */}
        <div className="space-y-12">
          {/* Subscriptions Hub */}
          {subscriptions.length > 0 && (
            <section>
              <div className="flex items-center gap-6 mb-10">
                <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] uppercase fonzo-heading">My <span className="text-[#0066CC]">Subscriptions</span></h2>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {subscriptions.map((subscription: Subscription) => (
                  <div key={subscription.id} className="bg-white border border-gray-200 rounded-[40px] p-10 shadow-lg hover:border-[#0066CC]/30 transition-all group relative overflow-hidden">
                    <div className="flex justify-between items-start mb-10">
                      <div>
                        <p className="text-xl font-black text-[#1a1a2e] uppercase mb-1">{subscription.plan_name}</p>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">DELIVERED EVERY {subscription.interval_days} DAYS</p>
                      </div>
                      {getStatusBadge(subscription.status, subscription.cancel_at_period_end)}
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-10 pb-10 border-b border-gray-200">
                      <div>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-2">Quantity</p>
                        <p className="text-lg font-black text-[#1a1a2e]">{subscription.quantity} Units</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em] mb-2">Price</p>
                        <p className="text-lg font-black text-[#0066CC]">{"\u00A3"}{parseFloat(subscription.price.toString()).toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-4 text-xs font-black text-gray-500 uppercase tracking-tighter">
                        <RefreshCw className="h-4 w-4 text-[#0066CC] animate-spin-slow" />
                        Next Delivery: {new Date(subscription.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
                      </div>

                      {!subscription.cancel_at_period_end && (
                        <button
                          onClick={() => handleSubscriptionAction(subscription.id, 'cancel')}
                          className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-6 py-2 rounded-xl text-[10px] font-black border border-red-200 transition-all uppercase"
                        >
                          Cancel Subscription
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Order Archive */}
          <section>
            <div className="flex items-center gap-6 mb-10 pt-10">
              <h2 className="text-3xl md:text-5xl font-black text-[#1a1a2e] uppercase fonzo-heading">Order <span className="text-[#0066CC]">History</span></h2>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-32 bg-[#F0F2F5] rounded-[56px] border border-gray-200">
                <p className="text-2xl font-black text-gray-300 uppercase mb-8">No Orders Found</p>
                <Link href={`/${storeSlug}`}>
                  <button className="bg-[#0066CC] text-white px-12 py-5 rounded-full font-black uppercase shadow-lg hover:bg-[#004999] transition-all">
                    Place First Order
                  </button>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order: Order) => (
                  <div key={order.id} className="bg-white border border-gray-200 rounded-[32px] p-6 md:p-10 shadow-md hover:border-[#0066CC]/30 transition-all group">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                      <div className="flex flex-wrap gap-10 items-center">
                        <div className="bg-[#F0F2F5] h-20 w-20 rounded-[24px] flex items-center justify-center border border-gray-200">
                          <Package className="h-10 w-10 text-gray-300 group-hover:text-[#0066CC] transition-colors" />
                        </div>
                        <div>
                          <div className="flex items-center gap-4 mb-2">
                            <p className="text-2xl font-black text-[#1a1a2e] uppercase fonzo-heading">#{order.order_number}</p>
                            {order.is_subscription_order && (
                              <Badge className="bg-[#FFD000] text-[#1a1a2e] border-none font-black text-[10px] uppercase h-6 px-3 rounded-lg">Subscription</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs font-black text-gray-400 uppercase tracking-tighter">
                            <Calendar className="h-4 w-4" />
                            {new Date(order.created_at).toLocaleDateString('en-GB')}
                            <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                            {"\u00A3"}{parseFloat(order.total_amount.toString()).toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-8">
                        <span className="text-xs font-black uppercase tracking-widest text-[#0066CC]">{order.status}</span>
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="bg-[#F0F2F5] text-[#1a1a2e] hover:bg-[#0066CC] hover:text-white p-5 h-auto rounded-2xl flex items-center gap-3 transition-all font-black uppercase text-xs border border-gray-200 group/btn"
                        >
                          <Eye className="h-5 w-5" />
                          View Details
                          <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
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

      {/* Subscription Action Confirmation Dialog */}
      <AlertDialog open={isActionDialogOpen} onOpenChange={setIsActionDialogOpen}>
        <AlertDialogContent className="bg-white border-gray-200 rounded-[40px] p-10 text-[#1a1a2e]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-3xl font-black uppercase fonzo-heading mb-4">
              {subscriptionAction?.action === 'cancel' && 'Cancel Subscription?'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-500 font-bold uppercase tracking-tighter text-lg mb-8 leading-relaxed">
              {subscriptionAction?.action === 'cancel' &&
                'Your current subscription will remain active until the end of the current period. You can reactivate it at any time before it expires.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-4">
            <AlertDialogCancel disabled={actionLoading} className="bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] hover:bg-gray-200 rounded-full px-10 h-16 font-black uppercase">Go Back</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubscriptionAction}
              disabled={actionLoading}
              className={`rounded-full px-10 h-16 font-black uppercase shadow-lg ${subscriptionAction?.action === 'cancel' ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-[#0066CC] text-white hover:bg-[#004999]'}`}
            >
              {actionLoading ? 'Processing...' : 'Confirm Action'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
