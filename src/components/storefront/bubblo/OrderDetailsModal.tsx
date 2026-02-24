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
        className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] transition-opacity duration-500"
        onClick={onClose}
      />

      {/* Modal - Premium Dark */}
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 md:p-8 pointer-events-none font-alan">
        <div className="bg-[#000000] rounded-[48px] border border-white/10 shadow-[0_0_100px_rgba(255,186,39,0.05)] max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-500 pointer-events-auto relative">

          {/* Decorative Background */}
          <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] w-[80%] h-[40%] bg-[#FF4A5D]/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[80%] h-[40%] bg-[#93D1FD]/10 rounded-full blur-[120px]" />
          </div>

          {/* Header */}
          <div className="relative z-10 p-10 md:p-12 flex items-center justify-between border-b border-white/5">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl md:text-4xl font-black uppercase italic bubblo-heading text-white">Manifest <span className="text-[#FF4A5D]">Details</span></h2>
                <div className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-black text-white/40 uppercase tracking-widest">
                  {order.status}
                </div>
              </div>
              <p className="text-sm font-black text-[#93D1FD] uppercase tracking-[0.3em]">Unit: #{order.order_number}</p>
            </div>
            <button
              onClick={onClose}
              className="w-16 h-16 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all hover:rotate-90 active:scale-90"
            >
              <X className="h-8 w-8" strokeWidth={3} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-10 md:p-12 space-y-12 relative z-10 custom-scrollbar">
            {/* Meta Data */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#1a1f14] p-8 rounded-[32px] border border-white/5 flex items-center gap-6">
                <div className="bg-black p-4 rounded-2xl text-[#93D1FD]">
                  <Calendar className="h-6 w-6" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-1">Deployment Date</p>
                  <p className="text-xl font-black text-white italic">
                    {new Date(order.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
              <div className="bg-[#1a1f14] p-8 rounded-[32px] border border-white/5 flex items-center gap-6">
                <div className="bg-black p-4 rounded-2xl text-[#FF4A5D]">
                  <Package className="h-6 w-6" strokeWidth={2.5} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-1">Mission Status</p>
                  <p className="text-xl font-black text-[#FF4A5D] uppercase italic">{order.status}</p>
                </div>
              </div>
            </div>

            {/* Order Items */}
            {loading ? (
              <div className="text-center py-20 bg-[#1a1f14] rounded-[48px] border border-white/5">
                <div className="text-6xl mb-6 animate-spin-slow inline-block">🫧</div>
                <p className="text-2xl font-black text-white uppercase italic bubblo-heading">Decrypting Data...</p>
              </div>
            ) : orderItems && orderItems.length > 0 ? (
              <div className="space-y-6">
                <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.5em] italic">Payload Contents</h3>
                <div className="space-y-4">
                  {orderItems.map((item: OrderItem) => (
                    <div key={item.product_id} className="flex gap-6 bg-[#1a1f14] p-6 rounded-[32px] border border-white/5 group hover:border-[#93D1FD]/20 transition-all">
                      <div className="w-24 h-24 bg-black rounded-2xl flex-shrink-0 overflow-hidden border border-white/5 group-hover:border-[#93D1FD]/40 transition-all shadow-xl">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🫧</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h4 className="text-lg font-black text-white mb-1 uppercase italic truncate">{item.name}</h4>
                        <div className="flex items-center gap-4">
                          <p className="text-[10px] font-black text-[#93D1FD] uppercase tracking-widest bg-[#93D1FD]/5 px-2 py-0.5 rounded-full border border-[#93D1FD]/10">Units: {item.quantity}</p>
                          <p className="text-lg font-black text-white italic">
                            £{parseFloat(item.price_at_purchase.toString()).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex flex-col justify-center">
                        <p className="text-2xl font-black text-white bubblo-heading italic">
                          £{(parseFloat(item.price_at_purchase.toString()) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 bg-[#1a1f14] rounded-[48px] border border-white/5">
                <p className="text-xl font-black text-white/30 uppercase italic">No items found in reservoir</p>
              </div>
            )}

            {/* Shipping Address */}
            {shippingAddress && (
              <div className="space-y-6">
                <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.5em] italic">Delivery Coordinates</h3>
                <div className="bg-[#1a1f14] p-10 rounded-[48px] border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-8 text-6xl opacity-[0.03] italic font-black pointer-events-none group-hover:scale-110 transition-transform"><Truck className="h-20 w-20" /></div>
                  <div className="relative z-10 space-y-2">
                    <p className="text-2xl font-black text-white uppercase italic mb-4">{shippingAddress.full_name}</p>
                    <p className="text-lg font-bold text-white/50 italic uppercase tracking-tighter">{shippingAddress.address_line1}</p>
                    {shippingAddress.address_line2 && (
                      <p className="text-lg font-bold text-white/50 italic uppercase tracking-tighter">{shippingAddress.address_line2}</p>
                    )}
                    <p className="text-lg font-bold text-white/50 italic uppercase tracking-tighter">{shippingAddress.city}</p>
                    <p className="text-xl font-black text-[#93D1FD] uppercase tracking-widest mt-2">{shippingAddress.postcode}</p>
                    {shippingAddress.phone && (
                      <div className="flex items-center gap-2 mt-6 text-sm font-black text-white/30 uppercase tracking-widest italic">
                        <ShieldCheck className="h-4 w-4" /> Comm Link: {shippingAddress.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Total */}
            <div className="bg-[#FF4A5D] p-10 rounded-[48px] shadow-[0_20px_50px_-15px_rgba(255,74,93,0.5)]">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-xs font-black text-white/40 uppercase tracking-[0.4em] mb-2 italic">Final Settlement</p>
                  <p className="text-5xl font-black text-white bubblo-heading uppercase italic leading-none">Total</p>
                </div>
                <span className="text-6xl font-black text-white bubblo-heading italic leading-none">
                  £{parseFloat(order.total_amount.toString()).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 p-10 md:p-12 pt-6 border-t border-white/5 bg-black/50 backdrop-blur-xl">
            <Button
              onClick={onClose}
              className="w-full h-20 bg-white text-black hover:bg-[#93D1FD] hover:text-black font-black rounded-full text-xl uppercase italic shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-4 group"
            >
              Terminate View
              <Sparkles className="h-6 w-6 group-hover:rotate-12 transition-transform" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
