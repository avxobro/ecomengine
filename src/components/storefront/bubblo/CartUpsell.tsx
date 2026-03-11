'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { Plus, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface Variant {
    variant_id: string;
    product_id: string;
    variant_price: number;
    variant_options: string | null;
}

interface ProductRecommendation {
    id: string;
    name: string;
    slug: string;
    price: number;
    image_url: string | null;
    variants: Variant[];
}

interface CartUpsellProps {
    storeSlug: string;
    isSubscription?: boolean;
}

export default function CartUpsell({ storeSlug, isSubscription = false }: CartUpsellProps) {
    const { items, addItem } = useCart();
    const [recommendations, setRecommendations] = useState<ProductRecommendation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                const excludeIds = items.map(item => item.product_id).join(',');
                const response = await fetch(`/api/storefront/recommendations?store=${storeSlug}&exclude=${excludeIds}&limit=2`);
                if (response.ok) {
                    const data = await response.json();
                    setRecommendations(data.products);
                }
            } catch (error) {
                console.error('Failed to load upsells', error);
            } finally {
                setLoading(false);
            }
        };

        if (items.length > 0) {
            fetchRecommendations();
        }
    }, [items, storeSlug]);

    if (loading || recommendations.length === 0) return null;

    const handleAdd = (product: ProductRecommendation, variant: Variant) => {
        const rawPrice = typeof variant.variant_price === 'string' ? parseFloat(variant.variant_price) : variant.variant_price;
        const price = isSubscription ? rawPrice * 0.85 : rawPrice;
        addItem({
            product_id: product.id,
            product_variant_id: variant.variant_id,
            name: product.name,
            slug: product.slug,
            price,
            image_url: product.image_url || undefined,
            variant_options: variant.variant_options || undefined,
            isSubscription,
        });
    };

    return (
        <div className="mt-12 pt-12 border-t border-white/5">
            <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.4em] mb-6 italic flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-[#ffffff]" />
                Add more
            </h3>
            <div className="space-y-3">
                {recommendations.map((product) =>
                    product.variants.length > 0 ? (
                        product.variants.map((variant) => (
                            <div key={variant.variant_id} className="flex gap-4 bg-[#1a1f14] p-3 rounded-2xl border border-white/5 group hover:border-[#93D1FD]/20 transition-all relative overflow-hidden">
                                <div className="w-20 h-20 bg-black rounded-xl flex-shrink-0 overflow-hidden border border-white/10">
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-2xl">🫧</div>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                    <div>
                                        <Link href={`/${storeSlug}/${product.slug}`} className="hover:text-[#93D1FD] transition-colors">
                                            <h3 className="text-base font-black text-white uppercase italic truncate pr-4">{product.name}</h3>
                                        </Link>
                                        {variant.variant_options && (
                                            <p className="text-[10px] text-[#93D1FD] font-black uppercase tracking-widest mb-2 line-clamp-1">{variant.variant_options}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-lg font-black text-white bubblo-heading italic">
                                            £{(isSubscription ? parseFloat(variant.variant_price.toString()) * 0.85 : parseFloat(variant.variant_price.toString())).toFixed(2)}
                                        </p>
                                        <button
                                            onClick={() => handleAdd(product, variant)}
                                            className="h-8 w-8 bg-[#93D1FD] text-black hover:bg-[#FF4A5D] hover:text-white rounded-xl flex items-center justify-center flex-shrink-0 transition-all cursor-pointer active:scale-95 group/btn"
                                        >
                                            <Plus className="h-4 w-4 group-hover/btn:rotate-90 transition-transform" strokeWidth={3} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div key={product.id} className="flex gap-4 bg-[#1a1f14] p-3 rounded-2xl border border-white/5 group hover:border-[#93D1FD]/20 transition-all relative overflow-hidden">
                            <div className="w-20 h-20 bg-black rounded-xl flex-shrink-0 overflow-hidden border border-white/10">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl">🫧</div>
                                )}
                            </div>

                            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                                <Link href={`/${storeSlug}/${product.slug}`} className="hover:text-[#93D1FD] transition-colors">
                                    <h3 className="text-base font-black text-white uppercase italic truncate pr-4">{product.name}</h3>
                                </Link>
                                <div className="flex items-center justify-between">
                                    <p className="text-lg font-black text-white bubblo-heading italic">
                                        £{(isSubscription ? parseFloat(product.price.toString()) * 0.85 : parseFloat(product.price.toString())).toFixed(2)}
                                    </p>
                                    <button
                                        onClick={() => {
                                            const rawPrice = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
                                            addItem({
                                                product_id: product.id,
                                                name: product.name,
                                                slug: product.slug,
                                                price: isSubscription ? rawPrice * 0.85 : rawPrice,
                                                image_url: product.image_url || undefined,
                                                isSubscription,
                                            });
                                        }}
                                        className="h-8 w-8 bg-[#93D1FD] text-black hover:bg-[#FF4A5D] hover:text-white rounded-xl flex items-center justify-center flex-shrink-0 transition-all cursor-pointer active:scale-95 group/btn"
                                    >
                                        <Plus className="h-4 w-4 group-hover/btn:rotate-90 transition-transform" strokeWidth={3} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}
