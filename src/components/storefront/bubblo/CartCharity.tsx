'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';

interface Charity {
    id: string;
    name: string;
    description: string | null;
    percentage: number;
}

interface CartCharityProps {
    storeSlug: string;
}

export default function CartCharity({ storeSlug }: CartCharityProps) {
    const [charities, setCharities] = useState<Charity[]>([]);
    const [selectedCharity, setSelectedCharity] = useState<string>('');

    useEffect(() => {
        const fetchCharities = async () => {
            try {
                const response = await fetch(`/api/charities?store=${storeSlug}`);
                if (response.ok) {
                    const data = await response.json();
                    setCharities(data.charities);
                }
            } catch (error) {
                console.error('Error fetching charities:', error);
            }
        };
        fetchCharities();

        // Restore previous selection
        const saved = localStorage.getItem('pending_charity_donation');
        if (saved) setSelectedCharity(saved);
    }, [storeSlug]);

    const handleSelect = (charityId: string) => {
        setSelectedCharity(charityId);
        if (charityId) {
            localStorage.setItem('pending_charity_donation', charityId);
        } else {
            localStorage.removeItem('pending_charity_donation');
        }
    };

    if (charities.length === 0) return null;

    return (
        <div className="mt-12 pt-12 border-t border-white/5">
            <h3 className="text-xs font-black text-white/20 uppercase tracking-[0.4em] mb-2 italic flex items-center gap-3">
                <Heart className="h-4 w-4 text-[#FF4A5D]" fill="currentColor" />
                Choose Your Impact
            </h3>
            <p className="text-[10px] font-bold text-white/30 uppercase tracking-wider mb-6 ml-7">
                At no extra cost, select a non-profit and a % of your purchase will be donated
            </p>

            <div className="space-y-3">
                {charities.map((charity) => (
                    <div
                        key={charity.id}
                        onClick={() => handleSelect(selectedCharity === charity.id ? '' : charity.id)}
                        className={`flex items-center gap-4 p-4 rounded-3xl border cursor-pointer transition-all ${
                            selectedCharity === charity.id
                                ? 'border-[#FF4A5D]/40 bg-[#FF4A5D]/5'
                                : 'border-white/5 bg-black/40 hover:border-white/10'
                        }`}
                    >
                        <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                            selectedCharity === charity.id ? 'border-[#FF4A5D] bg-[#FF4A5D]' : 'border-white/20'
                        }`}>
                            {selectedCharity === charity.id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-white uppercase italic truncate">
                                {charity.name}
                                <span className="text-[#FF4A5D] ml-2">+{charity.percentage}%</span>
                            </p>
                            {charity.description && (
                                <p className="text-[10px] font-bold text-white/30 uppercase tracking-wider line-clamp-2">{charity.description}</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
