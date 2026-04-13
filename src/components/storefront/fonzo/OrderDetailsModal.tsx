'use client';

import { useState, useEffect } from 'react';
import { X, Package, Truck, Calendar, Sparkles, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrderItem {
  product_id: string;
  name: string;
  quantity: number;
  price_at_purchase: number;
  image_url?: string;
}

interface OrderDetailsModalProps {
  order: {
    id: string;
    order_number: string;
    total_amount: number;
    status: string;
    created_at: string;
    shipping_address?: any;
    items?: OrderItem[];
  };
  isOpen: boolean;
  onClose: () => void;
  onFetchItems?: (orderId: string) => Promise<{ items: OrderItem[]; shipping_address?: any }>;
}

export default function OrderDetailsModal({ order, isOpen, onClose, onFetchItems }: OrderDetailsModalProps) {
  const [orderItems, setOrderItems] = useState<OrderItem[]>(order.items || []);
  const [shippingAddress, setShippingAddress] = useState(order.shipping_address);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && (!order.items || order.items.length === 0) && onFetchItems) {
      setLoading(true);
      onFetchItems(order.id)
        .then((data) => {
          setOrderItems(data.items || []);
          if (data.shipping_address) {
            setShippingAddress(data.shipping_address);
          }
        })
        .catch((error) => {
          console.error('Failed to fetch order items:', error);
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (isOpen && order.items) {
      setOrderItems(order.items);
      setShippingAddress(order.shipping_address);
    }
  }, [isOpen, order.id, order.items, order.shipping_address, onFetchItems]);

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-md z-[100] transition-opacity duration-500"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 md:p-8 pointer-events-none fonzo-font">
        <div className="bg-white rounded-[48px] border border-gray-200 shadow-[0_0_100px_rgba(0,102,204,0.08)] max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-500 pointer-events-auto relative">

          {/* Header */}
          <div className="relative z-10 p-10 md:p-12 flex items-center justify-between border-b border-gray-200">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl md:text-4xl font-black uppercase fonzo-heading text-[#1a1a2e]">Order <span className="text-[#0066CC]">Details</span></h2>
                <div className="bg-[#F0F2F5] border border-gray-200 px-3 py-1 rounded-full text-[10px] font-black text-gray-500 uppercase tracking-widest">
                  {order.status}
                </div>
              </div>
              <p className="text-sm font-black text-[#0066CC] uppercase tracking-[0.3em]">#{order.order_number}</p>
            </div>
            <button
              onClick={onClose}
              className="w-16 h-16 rounded-full bg-[#F0F2F5] border border-gray-200 flex items-center justify-center text-gray-400 hover:text-[#1a1a2e] hover:bg-gray-100 transition-all hover:rotate-90 active:scale-90"
            >
              <X className="h-8 w-8" strokeWidth={3} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-10 md:p-12 space-y-12 relative z-10 custom-scrollbar">
            {/* Meta Data */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#F0F2F5] p-8 rounded-[32px] border border-gray-200 flex items-center gap-6">
                <div className="bg-white p-4 rounded-2xl text-[#0066CC]">
                  <Calendar className="h-6 w-6" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em] mb-1">Order Date</p>
                  <p className="text-xl font-black text-[#1a1a2e]">
                    {new Date(order.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
              <div className="bg-[#F0F2F5] p-8 rounded-[32px] border border-gray-200 flex items-center gap-6">
                <div className="bg-white p-4 rounded-2xl text-[#0066CC]">
                  <Package className="h-6 w-6" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.4em] mb-1">Status</p>
                  <p className="text-xl font-black text-[#0066CC] uppercase">{order.status}</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            {loading ? (
              <div className="text-center py-20 bg-[#F0F2F5] rounded-[48px] border border-gray-200">
                <div className="text-6xl mb-6 animate-spin-slow inline-block">🥤</div>
                <p className="text-2xl font-black text-[#1a1a2e] uppercase fonzo-heading">Loading...</p>
              </div>
            ) : orderItems && orderItems.length > 0 ? (
              <div className="space-y-6">
                <h3 className="text-xs font-black text-gray-300 uppercase tracking-[0.5em]">Order Contents</h3>
                <div className="space-y-4">
                  {orderItems.map((item: OrderItem) => (
                    <div key={item.product_id} className="flex gap-6 bg-[#F0F2F5] p-6 rounded-[32px] border border-gray-200 group hover:border-[#0066CC]/20 transition-all">
                      <div className="w-24 h-24 bg-white rounded-2xl flex-shrink-0 overflow-hidden border border-gray-200 group-hover:border-[#0066CC]/40 transition-all shadow-sm">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🥤</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h4 className="text-lg font-black text-[#1a1a2e] mb-1 uppercase truncate">{item.name}</h4>
                        <div className="flex items-center gap-4">
                          <p className="text-[10px] font-black text-[#0066CC] uppercase tracking-widest bg-[#0066CC]/5 px-2 py-0.5 rounded-full border border-[#0066CC]/10">Units: {item.quantity}</p>
                          <p className="text-lg font-black text-[#1a1a2e]">
                            £{parseFloat(item.price_at_purchase.toString()).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex flex-col justify-center">
                        <p className="text-2xl font-black text-[#1a1a2e] fonzo-heading">
                          £{(parseFloat(item.price_at_purchase.toString()) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-[#F0F2F5] rounded-[48px] border border-gray-200">
                <p className="text-xl font-black text-gray-400 uppercase">No items found</p>
              </div>
            )}

            {/* Shipping Address */}
            {shippingAddress && (
              <div className="space-y-6">
                <h3 className="text-xs font-black text-gray-300 uppercase tracking-[0.5em]">Delivery Address</h3>
                <div className="bg-[#F0F2F5] p-10 rounded-[48px] border border-gray-200 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 text-6xl opacity-[0.04] font-black pointer-events-none group-hover:scale-110 transition-transform"><Truck className="h-20 w-20 text-[#0066CC]" /></div>
                  <div className="relative z-10 space-y-2">
                    <p className="text-2xl font-black text-[#1a1a2e] uppercase mb-4">{shippingAddress.full_name}</p>
                    <p className="text-lg font-bold text-gray-500 uppercase tracking-tighter">{shippingAddress.address_line1}</p>
                    {shippingAddress.address_line2 && (
                      <p className="text-lg font-bold text-gray-500 uppercase tracking-tighter">{shippingAddress.address_line2}</p>
                    )}
                    <p className="text-lg font-bold text-gray-500 uppercase tracking-tighter">{shippingAddress.city}</p>
                    <p className="text-xl font-black text-[#0066CC] uppercase tracking-widest mt-2">{shippingAddress.postcode}</p>
                    {shippingAddress.phone && (
                      <div className="flex items-center gap-2 mt-6 text-sm font-black text-gray-400 uppercase tracking-widest">
                        <ShieldCheck className="h-4 w-4" /> Phone: {shippingAddress.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Total */}
            <div className="bg-[#0066CC] p-10 rounded-[48px] shadow-[0_20px_50px_-15px_rgba(0,102,204,0.4)]">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs font-black text-white/50 uppercase tracking-[0.4em] mb-2">Final Amount</p>
                  <p className="text-5xl font-black text-white fonzo-heading uppercase leading-none">Total</p>
                </div>
                <span className="text-6xl font-black text-white fonzo-heading leading-none">
                  £{parseFloat(order.total_amount.toString()).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 p-10 md:p-12 pt-6 border-t border-gray-200 bg-white/80 backdrop-blur-xl">
            <Button
              onClick={onClose}
              className="w-full h-20 bg-[#0066CC] text-white hover:bg-[#004999] font-black rounded-full text-xl uppercase shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4 group"
            >
              Close
              <Sparkles className="h-6 w-6 group-hover:rotate-12 transition-transform" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
