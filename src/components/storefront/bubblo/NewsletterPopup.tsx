'use client';

import { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';
import Newsletter from './Newsletter';

interface NewsletterPopupProps {
    storeId: string;
}

const COOKIE_NAME = 'bubblo_newsletter_dismissed';

export default function NewsletterPopup({ storeId }: NewsletterPopupProps) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Check if already dismissed
        if (document.cookie.includes(COOKIE_NAME)) return;

        let timer: ReturnType<typeof setTimeout>;
        let cancelled = false;

        // Check if logged in
        const checkAndShow = async () => {
            try {
                const response = await fetch('/api/account/auth/check');
                const data = await response.json();
                if (data.authenticated) return;
            } catch {
                // continue — show popup if auth check fails
            }

            if (!cancelled) {
                timer = setTimeout(() => setVisible(true), 60000);
            }
        };

        checkAndShow();

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, []);

    const dismiss = () => {
        setVisible(false);
        // Set cookie for 1 day
        const expires = new Date(Date.now() + 86400000).toUTCString();
        document.cookie = `${COOKIE_NAME}=1; path=/; expires=${expires}`;
    };

    if (!visible) return null;

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[200] animate-in fade-in duration-300"
                onClick={dismiss}
            />

            {/* Dialog */}
            <div className="fixed inset-0 z-[201] flex items-center justify-center p-4 pointer-events-none">
                <div className="bg-[#0F140A] border border-white/10 rounded-3xl md:rounded-[48px] p-8 md:p-14 w-full max-w-lg shadow-[0_40px_100px_-20px_rgba(255,74,93,0.3)] pointer-events-auto animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 relative overflow-hidden font-alan">
                    {/* Decorative glow */}
                    <div className="absolute top-[-30%] right-[-30%] w-[60%] h-[60%] bg-[#FF4A5D]/10 rounded-full blur-[80px] pointer-events-none" />
                    <div className="absolute bottom-[-30%] left-[-30%] w-[60%] h-[60%] bg-[#93D1FD]/10 rounded-full blur-[80px] pointer-events-none" />

                    {/* Close */}
                    <button
                        onClick={dismiss}
                        className="absolute top-4 right-4 md:top-6 md:right-6 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-all z-10"
                    >
                        <X className="h-4 w-4" strokeWidth={3} />
                    </button>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <Sparkles className="h-5 w-5 text-[#FF4A5D]" />
                            <span className="text-[10px] font-black text-[#FF4A5D] uppercase tracking-[0.4em]">Exclusive</span>
                        </div>

                        <h2 className="text-3xl md:text-4xl font-black text-white uppercase italic bubblo-heading mb-3 leading-tight">
                            Get the <span className="text-[#93D1FD]">inside scoop</span>
                        </h2>

                        <p className="text-white/40 text-sm md:text-base font-bold italic uppercase tracking-tighter mb-8 leading-relaxed">
                            Be the first to know about new flavours, exclusive drops & VIP offers.
                        </p>

                        <Newsletter storeId={storeId} onSuccess={dismiss} skipAuthCheck />

                        <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest mt-6 text-center">
                            No spam. Unsubscribe anytime.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
