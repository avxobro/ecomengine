'use client';

import { useCart } from '@/lib/cart-context';
import { X, Plus, Minus, Trash2, ShoppingBag, RefreshCw, ArrowRight, Sparkles, ShieldCheck, Truck } from 'lucide-react';
import { SHIPPING_CONFIG } from '@/lib/shipping-config';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import CartUpsell from './CartUpsell';

interface CartModalProps {
    storeSlug: string;
    basePath: string;
}

export default function CartModal({ storeSlug, basePath }: CartModalProps) {
    const link = (path: string) => {
        if (path === '') return basePath || '/';
        return `/${storeSlug}${path}`;
    };
    const { items, itemCount, totalAmount, isOpen, closeCart, updateQuantity, removeItem } = useCart();

    const hasSubscriptionItems = items.length > 0 && items.some((item: any) => item.isSubscription === true);

    if (!isOpen) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/95 backdrop-blur-md z-[100] transition-opacity duration-500"
                onClick={closeCart}
            />

            {/* Cart Drawer - Premium Dark */}
            <div className="fixed right-0 top-0 h-full w-full max-w-xl bg-black z-[101] flex flex-col animate-in slide-in-from-right duration-500 font-alan shadow-[0_0_100px_rgba(255,74,93,0.15)] outline-none ring-0">

                {/* Decorative Background Elements */}
                <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
                    <div className="absolute top-[-10%] right-[-10%] w-[80%] h-[40%] bg-[#FF4A5D]/10 rounded-full blur-[120px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[80%] h-[40%] bg-[#93D1FD]/10 rounded-full blur-[120px]" />
                </div>

                {/* Header */}
                <div className="relative z-10 p-4 md:p-6 lg:p-8 flex items-center justify-between">
                    <div className="flex items-center gap-3 md:gap-4">
                        <div className="relative scale-75 md:scale-90">
                            <div className="absolute inset-0 bg-[#FF4A5D] rounded-xl blur-lg opacity-40 animate-pulse" />
                            <div className="relative bg-[#FF4A5D] p-3 rounded-xl">
                                <ShoppingBag className="h-5 w-5 md:h-6 md:w-6 text-white" strokeWidth={2.5} />
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-0.5">
                                <h2 className="text-xl md:text-2xl font-black uppercase italic bubblo-heading text-white leading-none">Cart</h2>
                                {hasSubscriptionItems && (
                                    <div className="bg-[#93D1FD] text-black px-2 py-0.5 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                                        <RefreshCw className="h-2.5 w-2.5 animate-spin-slow" />
                                        AUTO
                                    </div>
                                )}
                            </div>
                            <p className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-[0.3em]">{itemCount} items</p>
                        </div>
                    </div>
                    <button
                        onClick={closeCart}
                        className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all hover:rotate-90"
                    >
                        <X className="h-5 w-5 md:h-6 md:w-6" strokeWidth={3} />
                    </button>
                </div>

                {/* Free Shipping Progress */}
                {items.length > 0 && (
                    <div className="relative z-10 px-6 md:px-12 py-2">
                        <div className="bg-[#1a1f14] p-4 rounded-[28px] border border-white/5 relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${totalAmount >= SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD ? 'bg-[#93D1FD] text-black' : 'bg-white/5 text-white/40'}`}>
                                        <Truck className="h-4 w-4" />
                                    </div>
                                    <p className="text-[10px] md:text-xs font-black uppercase tracking-widest italic">
                                        {totalAmount >= SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD ? (
                                            <span className="text-[#93D1FD]">Free Shipping Unlocked!</span>
                                        ) : (
                                            <span className="text-white/60">Add <span className="text-white">£{(SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD - totalAmount).toFixed(2)}</span> for free delivery</span>
                                        )}
                                    </p>
                                </div>
                                <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">{Math.round(Math.min(100, (totalAmount / SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD) * 100))}%</span>
                            </div>
                            <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                                <div
                                    className="h-full bg-gradient-to-r from-[#FF4A5D] to-[#93D1FD] transition-all duration-1000 ease-out rounded-full shadow-[0_0_15px_rgba(147,209,253,0.3)]"
                                    style={{ width: `${Math.min(100, (totalAmount / SHIPPING_CONFIG.FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto px-6 md:px-12 py-2 md:py-4 relative z-10 custom-scrollbar">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center py-20">
                            <div className="text-9xl mb-12 animate-pulse grayscale opacity-50">🫧</div>
                            <h3 className="text-4xl font-black text-white mb-6 bubblo-heading uppercase italic">Empty Cart</h3>
                            <p className="text-white/30 mb-12 font-bold italic text-xl uppercase tracking-tighter leading-relaxed max-w-sm">
                                Your cart is empty. Start shopping for your favorite drinks.
                            </p>
                            <button
                                onClick={closeCart}
                                className="h-20 bg-white text-black hover:bg-[#FF4A5D] hover:text-white font-black px-16 rounded-full shadow-2xl transition-all uppercase italic text-lg active:scale-95"
                            >
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="space-y-4">
                                {items.map((item: any, index: number) => (
                                    <div key={`${item.product_id}-${item.product_variant_id || index}`} className="flex gap-4 md:gap-6 bg-[#1a1f14] p-4 md:p-6 rounded-[32px] md:rounded-[40px] border border-white/5 group hover:border-[#FF4A5D]/20 transition-all relative overflow-hidden">
                                        {/* Product Image */}
                                        <div className="w-20 h-20 md:w-28 md:h-28 bg-black rounded-2xl md:rounded-3xl flex-shrink-0 overflow-hidden border border-white/10 relative group-hover:border-[#FF4A5D]/40 transition-all">
                                            {item.image_url ? (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-2xl md:text-4xl">🫧</div>
                                            )}
                                        </div>

                                        {/* Product Info */}
                                        <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                                            <div>
                                                <div className="flex justify-between items-start gap-4 mb-1">
                                                    <h3 className="text-xl font-black text-white uppercase italic truncate">{item.name}</h3>
                                                    <button
                                                        onClick={() => removeItem(item.product_id, item.product_variant_id)}
                                                        className="text-white/10 hover:text-red-500 transition-colors p-1"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                {item.variant_options && (
                                                    <p className="text-[10px] text-[#93D1FD] font-black uppercase tracking-widest mb-3">{item.variant_options}</p>
                                                )}
                                                {item.isSubscription && (
                                                    <div className="inline-flex items-center gap-2 bg-[#FF4A5D]/10 border border-[#FF4A5D]/20 text-[#FF4A5D] px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                                                        <RefreshCw className="h-3 w-3" /> Save 15% VIP
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between mt-2 md:mt-4">
                                                <div className="flex items-center bg-black/50 rounded-xl md:rounded-2xl border border-white/5 p-0.5 md:p-1">
                                                    <button
                                                        onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.product_variant_id)}
                                                        className="h-8 w-8 md:h-10 md:w-10 flex items-center justify-center text-white/30 hover:text-white hover:bg-white/5 rounded-lg md:rounded-xl transition-all"
                                                    >
                                                        <Minus className="h-3 w-3 md:h-4 md:w-4" strokeWidth={3} />
                                                    </button>
                                                    <span className="w-8 md:w-10 text-center font-black text-white text-base md:text-lg">{item.quantity}</span>
                                                    <button
                                                        onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.product_variant_id)}
                                                        className="h-8 w-8 md:h-10 md:w-10 flex items-center justify-center text-white/30 hover:text-white hover:bg-white/5 rounded-lg md:rounded-xl transition-all"
                                                    >
                                                        <Plus className="h-3 w-3 md:h-4 md:w-4" strokeWidth={3} />
                                                    </button>
                                                </div>
                                                <p className="text-xl md:text-2xl font-black text-white bubblo-heading italic">£{(item.price * item.quantity).toFixed(2)}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {!hasSubscriptionItems && <CartUpsell storeSlug={storeSlug} />}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="relative z-10 p-4 md:p-6 lg:p-8">
                        <div className="bg-[#1a1f14] p-4 md:p-6 rounded-[24px] md:rounded-[32px] border border-white/5 shadow-3xl mb-4 md:mb-6 space-y-3 md:space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-[0.4em]">Sub-Total</span>
                                <span className="font-black text-white uppercase italic text-sm md:text-base">£{totalAmount.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] md:text-xs font-black text-white/30 uppercase tracking-[0.4em]">Delivery</span>
                                <span className="text-[10px] md:text-xs font-black uppercase tracking-widest text-[#93D1FD] italic">Next page</span>
                            </div>
                            <div className="pt-3 md:pt-4 border-t border-white/5 flex justify-between items-center">
                                <p className="text-sm md:text-lg font-black text-white bubblo-heading uppercase italic">Total</p>
                                <span className="text-xl md:text-3xl font-black text-[#93D1FD] bubblo-heading italic">£{totalAmount.toFixed(2)}</span>
                            </div>
                        </div>

                        <Link href={hasSubscriptionItems ? link('/checkout?type=subscription') : link('/checkout')} onClick={closeCart} className="block group">
                            <button className="w-full h-14 md:h-18 bg-[#93D1FD] hover:bg-white text-black font-black rounded-2xl md:rounded-[28px] text-base md:text-xl shadow-[0_20px_60px_-15px_rgba(147,209,253,0.5)] transition-all flex items-center justify-center gap-3 uppercase italic active:scale-95 group overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-150 transition-transform duration-700">
                                    <Sparkles className="h-6 w-6 md:h-8 md:w-8" />
                                </div>
                                Checkout
                                <ArrowRight className="h-5 w-5 md:h-7 md:w-7 group-hover:translate-x-3 transition-transform" strokeWidth={3} />
                            </button>
                        </Link>

                        <div className="mt-4 md:mt-6 flex items-center justify-between px-2">
                            <button onClick={closeCart} className="text-[10px] font-black text-white/20 hover:text-white uppercase tracking-[0.4em] transition-colors italic">
                                Close
                            </button>
                            <div className="flex items-center gap-2 text-[10px] font-black text-[#93D1FD]/40 uppercase tracking-[0.4em] italic">
                                <ShieldCheck className="h-3 w-3" />
                                Secure Checkout
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
