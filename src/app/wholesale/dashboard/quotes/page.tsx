import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import Link from 'next/link';
import { FileText, ArrowRight, Plus } from 'lucide-react';

const statusColor: Record<string, string> = {
    requested: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    quoted: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    expired: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    converted: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
};

export default async function WholesaleQuotesPage() {
    const token = await getCustomerCookie();
    const payload = await verifyToken(token!);

    const result = await pool.query(
        `SELECT q.*,
       (SELECT COUNT(*) FROM wholesale_quote_items WHERE quote_id = q.id) as item_count
     FROM wholesale_quotes q
     WHERE q.customer_id = $1
     ORDER BY q.created_at DESC`,
        [payload!.id]
    );

    const quotes = result.rows;

    return (
        <div className="p-6 lg:p-10">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Quotes</h1>
                    <p className="text-white/40 mt-1 text-sm">Track and manage your wholesale quote requests</p>
                </div>
                <Link
                    href="/wholesale/dashboard/products"
                    className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF4A5D] hover:bg-[#FF4A5D]/80 text-white text-sm font-semibold transition-colors"
                >
                    <Plus className="h-4 w-4" />
                    New Quote
                </Link>
            </div>

            {quotes.length === 0 ? (
                <div className="bg-[#111] rounded-2xl border border-white/5 p-16 text-center">
                    <FileText className="h-12 w-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/30 text-lg font-medium">No quotes yet</p>
                    <p className="text-white/15 text-sm mt-1 mb-6">Browse products to request your first wholesale quote</p>
                    <Link href="/wholesale/dashboard/products" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF4A5D] hover:bg-[#FF4A5D]/80 text-white text-sm font-semibold transition-colors">
                        <Plus className="h-4 w-4" /> Browse Products
                    </Link>
                </div>
            ) : (
                <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-white/5 text-[10px] text-white/20 uppercase tracking-widest font-semibold">
                        <div className="col-span-3">Quote</div>
                        <div className="col-span-2">Date</div>
                        <div className="col-span-2">Items</div>
                        <div className="col-span-2">Total</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-1"></div>
                    </div>

                    {/* Rows */}
                    {quotes.map((quote: any) => (
                        <Link
                            key={quote.id}
                            href={`/wholesale/dashboard/quotes/${quote.id}`}
                            className="grid grid-cols-12 gap-4 px-6 py-5 border-b border-white/5 hover:bg-white/[0.02] transition-colors items-center group"
                        >
                            <div className="col-span-3">
                                <p className="text-sm font-semibold text-white">{quote.quote_number}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-white/40">{new Date(quote.created_at).toLocaleDateString('en-GB')}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-white/40">{quote.item_count} {parseInt(quote.item_count) === 1 ? 'product' : 'products'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm font-semibold text-white">
                                    {quote.total_amount ? `£${parseFloat(quote.total_amount).toFixed(2)}` : '—'}
                                </p>
                            </div>
                            <div className="col-span-2">
                                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColor[quote.status] || 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'}`}>
                                    {quote.status}
                                </span>
                            </div>
                            <div className="col-span-1 flex justify-end">
                                <ArrowRight className="h-4 w-4 text-white/10 group-hover:text-white/40 group-hover:translate-x-1 transition-all" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
