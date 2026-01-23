'use client';

import { useCart } from '@/lib/cart-context';
import { X, Plus, Minus, Trash2, ShoppingBag, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface CartModalProps {
  storeSlug: string;
  basePath: string;
}

export default function CartModal({ storeSlug, basePath }: CartModalProps) {
  // Helper to create links - always use full path with store slug for routing
  const link = (path: string) => {
    if (path === '') return basePath || '/';
    // Always include store slug in route, even on custom domains
    return `/${storeSlug}${path}`;
  };
  const { items, itemCount, totalAmount, isOpen, closeCart, updateQuantity, removeItem } = useCart();

  // Check if cart contains subscription items
  const hasSubscriptionItems = items.length > 0 && items[0].isSubscription === true;
  const cartType = hasSubscriptionItems ? 'subscription' : 'one-time';

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={closeCart}
      />

      {/* Cart Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="bg-[#8BD2FC] text-[#0F140A] p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-6 w-6" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black">Your Cart</h2>
                {hasSubscriptionItems && (
                  <Badge className="bg-blue-600 text-white border-blue-700">
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Subscription
                  </Badge>
                )}
              </div>
              <p className="text-sm font-bold">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
            </div>
          </div>
          <button
            onClick={closeCart}
            className="hover:bg-[#0F140A]/10 p-2 rounded-full transition-colors cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingBag className="h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Your cart is empty</h3>
              <p className="text-gray-600 mb-6">Add some products to get started!</p>
              <Button onClick={closeCart}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={`${item.product_id}-${item.product_variant_id || index}`} className="flex gap-4 bg-gray-50 p-4 rounded-lg">
                  {/* Product Image */}
                  <div className="w-20 h-20 bg-gray-200 rounded flex-shrink-0 overflow-hidden">
                    {item.image_url ? (
                      <img 
                        src={item.image_url} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        No image
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-1">
                      <h3 className="font-semibold text-gray-800 truncate flex-1">{item.name}</h3>
                      {item.isSubscription && (
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-300 flex-shrink-0">
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Sub
                        </Badge>
                      )}
                    </div>
                    {item.brand_name && (
                      <p className="text-xs text-gray-500 mb-1">{item.brand_name}</p>
                    )}
                    {item.variant_options && (
                      <p className="text-xs text-gray-600 mb-2 font-medium">{item.variant_options}</p>
                    )}
                    {item.isSubscription && (
                      <p className="text-xs text-blue-600 font-bold mb-2">
                        🎉 15% Subscription Discount Applied
                      </p>
                    )}
                    <p className="text-lg font-bold text-gray-800">
                      £{item.price.toFixed(2)}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="flex items-center border border-gray-300 rounded-lg">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.product_variant_id)}
                        className="p-2 hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="px-4 font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.product_variant_id)}
                        className="p-2 hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.product_id, item.product_variant_id)}
                      className="text-red-600 hover:text-red-700 p-2 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                    </div>
                  </div>

                  {/* Line Total */}
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Subtotal</p>
                    <p className="text-lg font-bold text-gray-800">
                      £{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t bg-white p-6 space-y-4">
            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal</span>
                <span className="font-semibold">£{totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="border-t pt-2 flex justify-between text-lg font-bold text-gray-800">
                <span>Total</span>
                <span>£{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            {hasSubscriptionItems ? (
              <Link href={link('/checkout?type=subscription')} onClick={closeCart}>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 text-lg transition-colors flex items-center justify-center gap-2">
                  <RefreshCw className="h-5 w-5" />
                  Continue to Subscription Checkout
                </Button>
              </Link>
            ) : (
              <Link href={link('/checkout')} onClick={closeCart}>
                <Button className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] text-white font-black py-6 text-lg transition-colors">
                  Proceed to Checkout
                </Button>
              </Link>
            )}

            {hasSubscriptionItems && (
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3 text-xs text-blue-800">
                <p className="font-bold mb-1">✨ Subscription Benefits:</p>
                <ul className="list-disc list-inside space-y-0.5 text-xs">
                  <li>Automatic recurring deliveries</li>
                  <li>15% discount on every order</li>
                  <li>Cancel or pause anytime</li>
                </ul>
              </div>
            )}

            <button
              onClick={closeCart}
              className="w-full text-center text-gray-600 hover:text-gray-900 text-sm font-medium py-2 cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}

