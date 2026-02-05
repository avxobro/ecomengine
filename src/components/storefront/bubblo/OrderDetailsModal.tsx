'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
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
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
          {/* Header */}
          <div className="bg-[#FFFFFF] text-[#0F140A] p-6 flex items-center justify-between border-b-4 border-[#0F140A]">
            <div>
              <h2 className="text-2xl font-black uppercase bubblo-heading">Order Details</h2>
              <p className="text-sm font-bold mt-1">#{order.order_number}</p>
            </div>
            <button
              onClick={onClose}
              className="hover:bg-[#0F140A]/10 p-2 rounded-full transition-colors cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Order Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#FFEE3E] p-4 rounded-xl">
                <p className="text-xs font-bold text-[#0F140A] mb-1 uppercase">Status</p>
                <p className="text-lg font-black text-[#0F140A] uppercase">{order.status}</p>
              </div>
              <div className="bg-[#FFEE3E] p-4 rounded-xl">
                <p className="text-xs font-bold text-[#0F140A] mb-1 uppercase">Date</p>
                <p className="text-lg font-black text-[#0F140A]">
                  {new Date(order.created_at).toLocaleDateString('en-GB', { 
                    day: 'numeric', 
                    month: 'short', 
                    year: 'numeric' 
                  })}
                </p>
              </div>
            </div>

            {/* Order Items */}
            {loading ? (
              <div className="text-center py-8">
                <p className="text-lg font-bold text-[#0F140A]">Loading order details...</p>
              </div>
            ) : orderItems && orderItems.length > 0 ? (
              <div>
                <h3 className="text-xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Items</h3>
                <div className="space-y-3">
                  {orderItems.map((item: OrderItem) => (
                    <div key={item.product_id} className="flex gap-4 bg-[#FFEE3E] p-4 rounded-xl">
                      <div className="w-20 h-20 bg-white rounded-lg flex-shrink-0 overflow-hidden">
                        {item.image_url ? (
                          <img 
                            src={item.image_url} 
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#0F140A] text-xs font-bold">
                            🫧
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-black text-[#0F140A] mb-1 uppercase">{item.name}</h4>
                        <p className="text-sm font-bold text-[#0F140A] mb-2">Qty: {item.quantity}</p>
                        <p className="text-lg font-black text-[#FF4A5D]">
                          £{parseFloat(item.price_at_purchase.toString()).toFixed(2)} each
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-[#0F140A]">
                          £{(parseFloat(item.price_at_purchase.toString()) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-lg font-bold text-[#0F140A]">No items found</p>
              </div>
            )}

            {/* Shipping Address */}
            {shippingAddress && (
              <div>
                <h3 className="text-xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Shipping Address</h3>
                <div className="bg-[#FFFFFF] p-4 rounded-xl">
                  <p className="font-bold text-[#0F140A]">{shippingAddress.full_name}</p>
                  <p className="text-[#0F140A]">{shippingAddress.address_line1}</p>
                  {shippingAddress.address_line2 && (
                    <p className="text-[#0F140A]">{shippingAddress.address_line2}</p>
                  )}
                  <p className="text-[#0F140A]">{shippingAddress.city}</p>
                  <p className="text-[#0F140A] font-bold">{shippingAddress.postcode}</p>
                  {shippingAddress.phone && (
                    <p className="text-[#0F140A] mt-2 font-bold">{shippingAddress.phone}</p>
                  )}
                </div>
              </div>
            )}

            {/* Total */}
            <div className="bg-[#0F140A] p-6 rounded-xl">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-black text-white uppercase bubblo-heading">Total</span>
                <span className="text-3xl font-black text-[#FFEE3E]">
                  £{parseFloat(order.total_amount.toString()).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t-4 border-[#0F140A] p-6 bg-[#FFEE3E]">
            <Button
              onClick={onClose}
              className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black py-4 text-lg uppercase"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

