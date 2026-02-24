'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import OrderDetailsModal from '@/components/storefront/bubblo/OrderDetailsModal';
import { Eye, LogOut, X, Package, RefreshCw, Sparkles, ArrowRight, User, Mail, Calendar, CreditCard, ShoppingBag, Heart } from 'lucide-react';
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
      return <span className="bg-[#FF4A5D]/10 text-[#FF4A5D] px-4 py-1 rounded-full text-[10px] font-black uppercase border border-[#FF4A5D]/20">Cancelling</span>;
    }
    switch (status) {
      case 'active':
        return <span className="bg-[#93D1FD]/10 text-[#93D1FD] px-4 py-1 rounded-full text-[10px] font-black uppercase border border-[#93D1FD]/20">Active</span>;
      case 'paused':
        return <span className="bg-white/5 text-white/40 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-white/10">Paused</span>;
      case 'cancelled':
        return <span className="bg-white/5 text-white/40 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-white/10 line-through">Cancelled</span>;
      default:
        return <span className="bg-white/5 text-white/40 px-4 py-1 rounded-full text-[10px] font-black uppercase border border-white/10">{status}</span>;
    }
  };

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Decorative Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <div className="flex items-center justify-center gap-4 mb-6">
            <Sparkles className="h-6 w-6 text-[#93D1FD] animate-pulse" />
            <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm block italic">Command Center</span>
            <Sparkles className="h-6 w-6 text-[#93D1FD] animate-pulse" />
          </div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            My <span className="text-[#FF4A5D]">Account</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Welcome home, {customer.name} 🫧
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:py-20 relative z-10">
        {/* Top Grid - Profile + Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-20">
          {/* Profile Details */}
          <div className="lg:col-span-2 bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-14 shadow-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 text-9xl opacity-[0.02] italic font-black select-none group-hover:scale-110 transition-transform duration-1000">INTEL</div>
            <div className="flex items-center gap-6 mb-12">
              <div className="bg-black p-5 rounded-2xl">
                <User className="h-8 w-8 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black text-white uppercase italic bubblo-heading">Identity <span className="text-[#93D1FD]">Report</span></h2>
            </div>

            <div className="grid md:grid-cols-2 gap-10 md:gap-20">
              <div className="space-y-8">
                <div>
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] block mb-2">Designation</label>
                  <p className="text-2xl font-black text-white uppercase italic tracking-tighter">{customer.name}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] block mb-2">Comms Channel</label>
                  <p className="text-xl font-black text-white/60 tracking-tighter">{customer.email}</p>
                </div>
              </div>
              <div className="space-y-8">
                <div>
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] block mb-2">Direct Link</label>
                  <p className="text-xl font-black text-white/60 italic tracking-tighter">{customer.phone || 'NO LINK ESTABLISHED'}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] block mb-2">Active Since</label>
                  <div className="flex items-center gap-3 text-xl font-black text-white italic tracking-tighter">
                    <Calendar className="h-5 w-5 text-[#FF4A5D]" />
                    {new Date(customer.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rapid Response / Actions */}
          <div className="bg-[#1a1f14] border border-white/5 rounded-[48px] p-10 md:p-12 shadow-3xl">
            <h2 className="text-2xl font-black text-white/30 mb-8 uppercase italic tracking-widest text-center">Quick Links</h2>
            <div className="space-y-6">
              <Link href={`/${storeSlug}`} className="block">
                <button className="w-full h-16 bg-white text-black hover:bg-[#FF4A5D] hover:text-white font-black rounded-2xl transition-all uppercase italic flex items-center justify-center gap-3 shadow-xl active:scale-95 group">
                  Continue Shopping
                  <ShoppingBag className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </button>
              </Link>
              <Link href={`/${storeSlug}/account/wishlist`} className="block">
                <button className="w-full h-16 bg-black text-white hover:bg-[#93D1FD] hover:text-black font-black rounded-2xl border border-white/10 transition-all uppercase italic flex items-center justify-center gap-3 shadow-xl active:scale-95 group">
                  My Wishlist
                  <Heart className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </button>
              </Link>
              <button
                onClick={handleLogout}
                disabled={logoutLoading}
                className="w-full h-16 bg-[#FF4A5D]/10 text-[#FF4A5D] hover:bg-[#FF4A5D] hover:text-white font-black rounded-2xl transition-all uppercase italic border border-[#FF4A5D]/20 flex items-center justify-center gap-3 active:scale-95"
              >
                <LogOut className="h-5 w-5" />
                {logoutLoading ? 'Extracting...' : 'Logout Sequence'}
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
                <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading">Active <span className="text-[#93D1FD]">Cycles</span></h2>
                <div className="flex-1 h-px bg-white/5"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {subscriptions.map((subscription: Subscription) => (
                  <div key={subscription.id} className="bg-[#1a1f14] border border-white/5 rounded-[40px] p-10 shadow-3xl hover:border-white/10 transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 text-6xl opacity-[0.02] italic font-black select-none">SUB</div>
                    <div className="flex justify-between items-start mb-10">
                      <div>
                        <p className="text-xl font-black text-white uppercase italic mb-1">{subscription.plan_name}</p>
                        <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">AUTOPILOT DROP EVERY {subscription.interval_days} DAYS</p>
                      </div>
                      {getStatusBadge(subscription.status, subscription.cancel_at_period_end)}
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-10 pb-10 border-b border-white/5">
                      <div>
                        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-2">Allocation</p>
                        <p className="text-lg font-black text-white">{subscription.quantity} Units</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-2">Trade</p>
                        <p className="text-lg font-black text-[#FF4A5D]">£{parseFloat(subscription.price.toString()).toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center gap-4 text-xs font-black text-white/40 uppercase tracking-tighter italic">
                        <RefreshCw className="h-4 w-4 text-[#93D1FD] animate-spin-slow" />
                        Next Drop: {new Date(subscription.current_period_end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
                      </div>

                      {!subscription.cancel_at_period_end && (
                        <button
                          onClick={() => handleSubscriptionAction(subscription.id, 'cancel')}
                          className="bg-black text-[#FF4A5D] hover:bg-[#FF4A5D] hover:text-white px-6 py-2 rounded-xl text-[10px] font-black border border-[#FF4A5D]/20 transition-all uppercase italic"
                        >
                          Abort Cycle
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
              <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading">Order <span className="text-[#FF4A5D]">Archive</span></h2>
              <div className="flex-1 h-px bg-white/5"></div>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-32 bg-[#1a1f14] rounded-[56px] border border-white/5">
                <p className="text-2xl font-black text-white/20 uppercase italic mb-8">No Trade History Detected</p>
                <Link href={`/${storeSlug}`}>
                  <button className="bg-[#FF4A5D] text-white px-12 py-5 rounded-full font-black uppercase italic shadow-2xl hover:scale-105 transition-all">
                    Initialize First Order
                  </button>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order: Order) => (
                  <div key={order.id} className="bg-[#1a1f14] border border-white/5 rounded-[32px] p-6 md:p-10 shadow-2xl hover:border-white/10 transition-all group">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                      <div className="flex flex-wrap gap-10 items-center">
                        <div className="bg-black h-20 w-20 rounded-[24px] flex items-center justify-center border border-white/5">
                          <Package className="h-10 w-10 text-white/20 group-hover:text-[#93D1FD] transition-colors" />
                        </div>
                        <div>
                          <div className="flex items-center gap-4 mb-2">
                            <p className="text-2xl font-black text-white uppercase italic bubblo-heading">#{order.order_number}</p>
                            {order.is_subscription_order && (
                              <Badge className="bg-[#93D1FD] text-black border-none font-black text-[10px] uppercase h-6 px-3 rounded-lg">Cycle</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-xs font-black text-white/30 uppercase tracking-tighter italic">
                            <Calendar className="h-4 w-4" />
                            {new Date(order.created_at).toLocaleDateString('en-GB')}
                            <span className="w-1.5 h-1.5 bg-white/10 rounded-full"></span>
                            £{parseFloat(order.total_amount.toString()).toFixed(2)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-8">
                        <span className="text-xs font-black uppercase italic tracking-widest text-[#FF4A5D] drop-shadow-[0_0_8px_rgba(255,74,93,0.3)]">{order.status}</span>
                        <button
                          onClick={() => handleViewOrder(order)}
                          className="bg-white/5 text-white hover:bg-white hover:text-black p-5 h-auto rounded-2xl flex items-center gap-3 transition-all font-black uppercase italic text-xs border border-white/5 group/btn"
                        >
                          <Eye className="h-5 w-5" />
                          View Intel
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
        <AlertDialogContent className="bg-[#1a1f14] border-white/5 rounded-[40px] p-10 font-alan text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-3xl font-black uppercase italic bubblo-heading mb-4">
              {subscriptionAction?.action === 'cancel' && 'Abort Cycle?'}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-white/40 font-bold italic uppercase tracking-tighter text-lg mb-8 leading-relaxed">
              {subscriptionAction?.action === 'cancel' &&
                'Your current cycle will finish its designated run, then deactivate. You can restore this frequency at any point before the final drop.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-4">
            <AlertDialogCancel disabled={actionLoading} className="bg-white/5 border-white/10 text-white hover:bg-white hover:text-black rounded-full px-10 h-16 font-black uppercase italic">Go Back</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubscriptionAction}
              disabled={actionLoading}
              className={`rounded-full px-10 h-16 font-black uppercase italic shadow-2xl ${subscriptionAction?.action === 'cancel' ? 'bg-[#FF4A5D] hover:bg-[#FF4A5D]/80 text-white' : 'bg-[#93D1FD] text-black hover:bg-[#93D1FD]/80'}`}
            >
              {actionLoading ? 'Transmitting...' : 'Confirm Action'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
