import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import Link from 'next/link';
import { ArrowLeft, Package, Calendar, Clock, AlertCircle } from 'lucide-react';
import QuoteActions from '@/components/wholesale/QuoteActions';

const statusColor: Record<string, string> = {
    requested: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    quoted: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    expired: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    converted: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
};

const statusMessage: Record<string, string> = {
    requested: 'Your quote request is being reviewed. We\'ll get back to you with pricing shortly.',
    quoted: 'Pricing is ready! Review the details below and accept or reject this quote.',
    accepted: 'You accepted this quote. An invoice will be generated shortly.',
    rejected: 'You rejected this quote.',
    expired: 'This quote has expired.',
    converted: 'This quote has been converted to an invoice.',
};

export default async function QuoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const token = await getCustomerCookie();
    const payload = await verifyToken(token!);

    const quoteResult = await pool.query(
        'SELECT * FROM wholesale_quotes WHERE id = $1 AND customer_id = $2',
        [id, payload!.id]
    );

    if (quoteResult.rows.length === 0) notFound();

    const quote = quoteResult.rows[0];

    const itemsResult = await pool.query(
        `SELECT qi.*, p.name as product_name, p.slug as product_slug,
            (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as product_image
     FROM wholesale_quote_items qi
     JOIN products p ON qi.product_id = p.id
     WHERE qi.quote_id = $1
     ORDER BY qi.created_at`,
        [id]
    );

    const items = itemsResult.rows;

    return (
        <div className="p-6 lg:p-10 max-w-4xl">
            {/* Back */}
            <Link href="/wholesale/dashboard/quotes" className="inline-flex items-center gap-2 text-sm text-white/30 hover:text-white/60 transition-colors mb-6">
                <ArrowLeft className="h-4 w-4" /> Back to Quotes
            </Link>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-3xl font-bold text-white tracking-tight">{quote.quote_number}</h1>
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColor[quote.status] || ''}`}>
                            {quote.status}
                        </span>
                    </div>
                    <p className="text-sm text-white/30">
                        Requested on {new Date(quote.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
            </div>

            {/* Status Message */}
            <div className={`rounded-xl border p-4 mb-8 flex items-start gap-3 ${quote.status === 'quoted' ? 'bg-blue-500/5 border-blue-500/20' :
                    quote.status === 'requested' ? 'bg-amber-500/5 border-amber-500/20' :
                        'bg-white/[0.02] border-white/5'
                }`}>
                {quote.status === 'quoted' ? <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" /> :
                    quote.status === 'requested' ? <Clock className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" /> :
                        <AlertCircle className="h-5 w-5 text-white/20 flex-shrink-0 mt-0.5" />}
                <p className="text-sm text-white/50">{statusMessage[quote.status] || ''}</p>
            </div>

            {/* Line Items */}
            <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden mb-6">
                <div className="px-6 py-4 border-b border-white/5">
                    <h2 className="text-sm font-semibold text-white">Line Items</h2>
                </div>
                <div className="divide-y divide-white/5">
                    {items.map((item: any) => (
                        <div key={item.id} className="px-6 py-4 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-[#0a0a0a] flex-shrink-0 overflow-hidden border border-white/5">
                                {item.product_image ? (
                                    <img src={item.product_image} alt={item.product_name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center"><Package className="h-4 w-4 text-white/10" /></div>
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">{item.product_name}</p>
                                <p className="text-xs text-white/30">Qty: {item.quantity}</p>
                            </div>
                            <div className="text-right">
                                {item.unit_price ? (
                                    <>
                                        <p className="text-sm font-semibold text-white">£{parseFloat(item.total_price).toFixed(2)}</p>
                                        <p className="text-[11px] text-white/30">£{parseFloat(item.unit_price).toFixed(2)} each</p>
                                    </>
                                ) : (
                                    <p className="text-xs text-white/20 italic">Awaiting pricing</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Totals (only show if quoted/accepted/converted) */}
            {quote.total_amount && (
                <div className="bg-[#111] rounded-2xl border border-white/5 p-6 mb-6">
                    <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                            <span className="text-white/40">Subtotal</span>
                            <span className="text-white font-medium">£{parseFloat(quote.subtotal).toFixed(2)}</span>
                        </div>
                        {parseFloat(quote.shipping_amount) > 0 && (
                            <div className="flex justify-between text-sm">
                                <span className="text-white/40">Shipping</span>
                                <span className="text-white font-medium">£{parseFloat(quote.shipping_amount).toFixed(2)}</span>
                            </div>
                        )}
                        {parseFloat(quote.vat_amount) > 0 && (
                            <div className="flex justify-between text-sm">
                                <span className="text-white/40">VAT</span>
                                <span className="text-white font-medium">£{parseFloat(quote.vat_amount).toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between text-lg font-bold pt-3 border-t border-white/5">
                            <span className="text-white">Total</span>
                            <span className="text-[#FF4A5D]">£{parseFloat(quote.total_amount).toFixed(2)}</span>
                        </div>
                    </div>
                    {quote.valid_until && (
                        <div className="mt-4 flex items-center gap-2 text-xs text-white/20">
                            <Calendar className="h-3.5 w-3.5" />
                            Valid until {new Date(quote.valid_until).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </div>
                    )}
                </div>
            )}

            {/* Notes */}
            {quote.notes && (
                <div className="bg-[#111] rounded-2xl border border-white/5 p-6 mb-6">
                    <h3 className="text-xs text-white/20 uppercase tracking-widest font-semibold mb-2">Your Notes</h3>
                    <p className="text-sm text-white/50">{quote.notes}</p>
                </div>
            )}

            {/* Actions */}
            {quote.status === 'quoted' && (
                <QuoteActions quoteId={quote.id} />
            )}
        </div>
    );
}
