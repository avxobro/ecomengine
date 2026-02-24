'use client';

import { useState } from 'react';
import { Package, Plus, Minus, ShoppingBag, X, Send, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';

interface Product {
    id: string;
    name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    brand_name: string | null;
    category_name: string | null;
}

interface QuoteItem {
    product_id: string;
    name: string;
    image_url: string | null;
    quantity: number;
}

interface ProductsCatalogProps {
    products: Product[];
    storeId: string | null;
}

export default function ProductsCatalog({ products, storeId }: ProductsCatalogProps) {
    const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
    const [showQuotePanel, setShowQuotePanel] = useState(false);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const addToQuote = (product: Product) => {
        setQuoteItems(prev => {
            const existing = prev.find(item => item.product_id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.product_id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { product_id: product.id, name: product.name, image_url: product.image_url, quantity: 1 }];
        });
        setShowQuotePanel(true);
    };

    const updateQuantity = (productId: string, delta: number) => {
        setQuoteItems(prev =>
            prev.map(item => {
                if (item.product_id === productId) {
                    const newQty = item.quantity + delta;
                    return newQty <= 0 ? item : { ...item, quantity: newQty };
                }
                return item;
            })
        );
    };

    const removeItem = (productId: string) => {
        setQuoteItems(prev => prev.filter(item => item.product_id !== productId));
    };

    const getItemQuantity = (productId: string) => {
        return quoteItems.find(item => item.product_id === productId)?.quantity || 0;
    };

    const submitQuote = async () => {
        if (quoteItems.length === 0) return;
        setSubmitting(true);

        try {
            const response = await fetch('/api/wholesale/quotes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: quoteItems.map(item => ({
                        product_id: item.product_id,
                        quantity: item.quantity,
                    })),
                    notes: notes || null,
                    store_id: storeId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to submit quote');
            }

            setSubmitted(true);
            toast.success('Quote request submitted!');

            setTimeout(() => {
                setQuoteItems([]);
                setNotes('');
                setShowQuotePanel(false);
                setSubmitted(false);
            }, 2000);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to submit quote');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="relative">
            {/* Product Grid */}
            {products.length === 0 ? (
                <div className="text-center py-20">
                    <Package className="h-12 w-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/30 text-lg font-medium">No wholesale products available</p>
                    <p className="text-white/15 text-sm mt-1">Check back later for updates</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
                    {products.map(product => {
                        const inQuote = getItemQuantity(product.id);
                        return (
                            <div
                                key={product.id}
                                className={`bg-[#111] rounded-2xl border overflow-hidden transition-all group ${inQuote > 0 ? 'border-[#FF4A5D]/30 shadow-lg shadow-[#FF4A5D]/5' : 'border-white/5 hover:border-white/10'
                                    }`}
                            >
                                {/* Product Image */}
                                <div className="aspect-square bg-[#0a0a0a] relative overflow-hidden">
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Package className="h-16 w-16 text-white/5" />
                                        </div>
                                    )}
                                    {inQuote > 0 && (
                                        <div className="absolute top-3 right-3 bg-[#FF4A5D] text-white text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center shadow-lg">
                                            {inQuote}
                                        </div>
                                    )}
                                </div>

                                {/* Product Info */}
                                <div className="p-5">
                                    {product.brand_name && (
                                        <p className="text-[10px] text-white/20 uppercase tracking-widest font-semibold mb-1">{product.brand_name}</p>
                                    )}
                                    <h3 className="text-base font-semibold text-white mb-1 line-clamp-1">{product.name}</h3>
                                    {product.description && (
                                        <p className="text-xs text-white/30 line-clamp-2 mb-4">{product.description}</p>
                                    )}
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs text-white/20 font-medium">RRP: £{parseFloat(String(product.price)).toFixed(2)}</p>
                                        {inQuote > 0 ? (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() => updateQuantity(product.id, -1)}
                                                    className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                                                >
                                                    <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                                                </button>
                                                <span className="w-8 text-center text-sm font-semibold text-white">{inQuote}</span>
                                                <button
                                                    onClick={() => updateQuantity(product.id, 1)}
                                                    className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                                                >
                                                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => addToQuote(product)}
                                                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FF4A5D] hover:bg-[#FF4A5D]/80 text-white text-xs font-semibold transition-colors"
                                            >
                                                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                                                Add
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Floating Quote Button */}
            {quoteItems.length > 0 && !showQuotePanel && (
                <button
                    onClick={() => setShowQuotePanel(true)}
                    className="fixed bottom-6 right-6 bg-[#FF4A5D] text-white px-6 py-4 rounded-2xl shadow-[0_10px_40px_-10px_rgba(255,74,93,0.5)] hover:shadow-[0_10px_40px_-5px_rgba(255,74,93,0.6)] transition-all flex items-center gap-3 font-semibold z-50"
                >
                    <ShoppingBag className="h-5 w-5" />
                    Review Quote ({quoteItems.length} items)
                </button>
            )}

            {/* Quote Panel Slide-over */}
            {showQuotePanel && (
                <>
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" onClick={() => setShowQuotePanel(false)} />
                    <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-[#0a0a0a] border-l border-white/5 z-[61] flex flex-col animate-in slide-in-from-right duration-300">
                        {/* Panel Header */}
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-white">Quote Request</h2>
                                <p className="text-xs text-white/30 mt-0.5">{quoteItems.length} {quoteItems.length === 1 ? 'product' : 'products'} selected</p>
                            </div>
                            <button onClick={() => setShowQuotePanel(false)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Items List */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-3">
                            {quoteItems.map(item => (
                                <div key={item.product_id} className="bg-[#111] rounded-xl border border-white/5 p-4 flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-lg bg-[#0a0a0a] flex-shrink-0 overflow-hidden">
                                        {item.image_url ? (
                                            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center"><Package className="h-5 w-5 text-white/10" /></div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{item.name}</p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <button onClick={() => updateQuantity(item.product_id, -1)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors">
                                                <Minus className="h-3 w-3" strokeWidth={3} />
                                            </button>
                                            <span className="w-8 text-center text-sm font-semibold text-white">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.product_id, 1)} className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors">
                                                <Plus className="h-3 w-3" strokeWidth={3} />
                                            </button>
                                        </div>
                                    </div>
                                    <button onClick={() => removeItem(item.product_id)} className="text-white/10 hover:text-red-400 transition-colors p-1">
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            ))}

                            {/* Notes */}
                            <div className="pt-4">
                                <label className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2 block">Additional Notes (optional)</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Any specific requirements, delivery preferences, etc."
                                    rows={3}
                                    className="w-full bg-[#111] border border-white/5 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-white/20 transition-colors resize-none"
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="p-6 border-t border-white/5">
                            <button
                                onClick={submitQuote}
                                disabled={submitting || submitted}
                                className={`w-full py-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${submitted
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-[#FF4A5D] hover:bg-[#FF4A5D]/80 text-white active:scale-[0.98]'
                                    } disabled:opacity-60`}
                            >
                                {submitted ? (
                                    <><Check className="h-5 w-5" /> Quote Submitted!</>
                                ) : submitting ? (
                                    <><Loader2 className="h-5 w-5 animate-spin" /> Submitting...</>
                                ) : (
                                    <><Send className="h-4 w-4" /> Submit Quote Request</>
                                )}
                            </button>
                            <p className="text-[11px] text-white/15 text-center mt-3">
                                We'll review your request and send pricing within 24 hours
                            </p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
