'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function QuoteActions({ quoteId }: { quoteId: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState<string | null>(null);

    const handleAction = async (action: 'accept' | 'reject') => {
        setLoading(action);
        try {
            const response = await fetch(`/api/wholesale/quotes/${quoteId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Failed to ${action} quote`);
            }

            toast.success(action === 'accept' ? 'Quote accepted!' : 'Quote rejected');
            router.refresh();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(null);
        }
    };

    return (
        <div className="flex gap-3">
            <button
                onClick={() => handleAction('accept')}
                disabled={loading !== null}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-50"
            >
                {loading === 'accept' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" strokeWidth={3} />}
                Accept Quote
            </button>
            <button
                onClick={() => handleAction('reject')}
                disabled={loading !== null}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-white/5 border border-white/10 hover:bg-red-500/10 hover:border-red-500/20 text-white/60 hover:text-red-400 font-semibold text-sm transition-all active:scale-[0.98] disabled:opacity-50"
            >
                {loading === 'reject' ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" strokeWidth={3} />}
                Reject Quote
            </button>
        </div>
    );
}
