'use client';

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import Newsletter from './Newsletter';

interface NewsletterBlockProps {
    storeId: string;
}

export default function NewsletterBlock({ storeId }: NewsletterBlockProps) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await fetch('/api/account/auth/check');
                const data = await response.json();
                if (data.authenticated) {
                    setIsAuthenticated(true);
                }
            } catch (error) {
                // ignore
            } finally {
                setChecked(true);
            }
        };
        checkAuth();
    }, []);

    // Don't render anything until we've checked, then hide if logged in
    if (!checked || isAuthenticated) {
        return null;
    }

    return (
        <div className="mb-24 py-16 px-10 md:px-20 bg-[#1a1f14] rounded-[60px] border border-white/5 shadow-2xl relative group overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform italic font-black text-8xl select-none">JOIN</div>
            <div className="max-w-3xl">
                <h4 className="text-3xl font-black text-white uppercase italic bubblo-heading mb-4">Get the inside scoop</h4>
                <p className="text-white/40 text-lg font-bold italic uppercase tracking-tighter mb-10 max-w-lg">
                    Enter your email to receive priority drops and exclusive offers.
                </p>
                <Newsletter storeId={storeId} />
            </div>
        </div>
    );
}
