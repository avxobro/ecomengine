'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import { Plus, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface ProductRecommendation {
    id: string;
    name: string;
    slug: string;
    price: number;
    image_url: string | null;
}

interface CartUpsellProps {
    storeSlug: string;
}

export default function CartUpsell({ storeSlug }: CartUpsellProps) {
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

    const handleAdd = (product: ProductRecommendation) => {
        addItem({
            product_id: product.id,
            name: product.name,
            slug: product.slug,
            price: typeof product.price === 'string' ? parseFloat(product.price) : product.price,
            image_url: product.image_url || undefined,
        });
    };

    return (
        <div className="mt-12 pt-12 border-t border-white/5">
            <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.4em] mb-6 italic flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-[#93D1FD]" />
                Strategic Add-ons
            </h3>
            <div className="space-y-4">
                {recommendations.map((product) => (
                    <div key={product.id} className="flex gap-5 bg-black/40 border border-white/5 p-4 rounded-3xl group hover:border-[#93D1FD]/20 transition-all relative overflow-hidden">
                        <div className="w-20 h-20 bg-black rounded-2xl flex-shrink-0 overflow-hidden border border-white/5">
                            {product.image_url ? (
                                <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-4xl">🫧</div>
                            )}
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <Link href={`/${storeSlug}/${product.slug}`} className="hover:text-[#93D1FD] transition-colors">
                                <p className="text-lg font-black text-white truncate uppercase italic mb-1">{product.name}</p>
                            </Link>
                            <p className="text-lg font-black text-[#93D1FD] bubblo-heading italic">£{parseFloat(product.price.toString()).toFixed(2)}</p>
                        </div>

                        <button
                            onClick={() => handleAdd(product)}
                            className="h-12 w-12 bg-[#93D1FD] text-black hover:bg-[#FF4A5D] hover:text-white rounded-2xl flex items-center justify-center flex-shrink-0 self-center transition-all cursor-pointer shadow-xl active:scale-95 group/btn"
                        >
                            <Plus className="h-6 w-6 group-hover/btn:rotate-90 transition-transform" strokeWidth={3} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
