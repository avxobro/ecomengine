import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import Link from 'next/link';
import { ArrowLeft, Package, Calendar, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const statusColor: Record<string, string> = {
    unpaid: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    paid: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    overdue: 'bg-red-500/10 text-red-400 border-red-500/20',
    cancelled: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
};

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const token = await getCustomerCookie();
    const payload = await verifyToken(token!);

    const invoiceResult = await pool.query(
        `SELECT i.*, q.quote_number
     FROM wholesale_invoices i
     LEFT JOIN wholesale_quotes q ON i.quote_id = q.id
     WHERE i.id = $1 AND i.customer_id = $2`,
        [id, payload!.id]
    );

    if (invoiceResult.rows.length === 0) notFound();

    const invoice = invoiceResult.rows[0];

    // Get items from related quote
    let items: any[] = [];
    if (invoice.quote_id) {
        const itemsResult = await pool.query(
            `SELECT qi.*, p.name as product_name,
              (SELECT url FROM product_images WHERE product_id = p.id ORDER BY display_order LIMIT 1) as product_image
       FROM wholesale_quote_items qi
       JOIN products p ON qi.product_id = p.id
       WHERE qi.quote_id = $1
       ORDER BY qi.created_at`,
            [invoice.quote_id]
        );
        items = itemsResult.rows;
    }

    const StatusIcon = invoice.status === 'paid' ? CheckCircle : invoice.status === 'overdue' ? AlertTriangle : Clock;

    return (
        <div className="p-6 lg:p-10 max-w-4xl">
            {/* Back */}
            <Link href="/wholesale/dashboard/invoices" className="inline-flex items-center gap-2 text-sm text-white/30 hover:text-white/60 transition-colors mb-6">
                <ArrowLeft className="h-4 w-4" /> Back to Invoices
            </Link>

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-3xl font-bold text-white tracking-tight">{invoice.invoice_number}</h1>
                        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColor[invoice.status] || ''}`}>
                            {invoice.status}
                        </span>
                    </div>
                    <p className="text-sm text-white/30">
                        Issued on {new Date(invoice.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        {invoice.quote_number && <> · From quote {invoice.quote_number}</>}
                    </p>
                </div>
            </div>

            {/* Status Card */}
            <div className={`rounded-xl border p-5 mb-8 flex items-center gap-4 ${invoice.status === 'paid' ? 'bg-emerald-500/5 border-emerald-500/20' :
                    invoice.status === 'overdue' ? 'bg-red-500/5 border-red-500/20' :
                        'bg-amber-500/5 border-amber-500/20'
                }`}>
                <StatusIcon className={`h-6 w-6 ${invoice.status === 'paid' ? 'text-emerald-400' :
                        invoice.status === 'overdue' ? 'text-red-400' :
                            'text-amber-400'
                    }`} />
                <div>
                    <p className={`text-sm font-semibold ${invoice.status === 'paid' ? 'text-emerald-400' :
                            invoice.status === 'overdue' ? 'text-red-400' :
                                'text-amber-400'
                        }`}>
                        {invoice.status === 'paid' ? 'Payment Received' :
                            invoice.status === 'overdue' ? 'Payment Overdue' :
                                'Awaiting Payment'}
                    </p>
                    {invoice.status === 'paid' && invoice.paid_at && (
                        <p className="text-xs text-white/30 mt-0.5">
                            Paid on {new Date(invoice.paid_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                            {invoice.payment_method && ` via ${invoice.payment_method}`}
                        </p>
                    )}
                    {invoice.due_date && invoice.status !== 'paid' && (
                        <p className="text-xs text-white/30 mt-0.5">
                            Due by {new Date(invoice.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    )}
                </div>
            </div>

            {/* Line Items */}
            {items.length > 0 && (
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
                                    <p className="text-xs text-white/30">Qty: {item.quantity} @ £{parseFloat(item.unit_price).toFixed(2)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-white">£{parseFloat(item.total_price).toFixed(2)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Totals */}
            <div className="bg-[#111] rounded-2xl border border-white/5 p-6 mb-6">
                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-white/40">Subtotal</span>
                        <span className="text-white font-medium">£{parseFloat(invoice.subtotal).toFixed(2)}</span>
                    </div>
                    {parseFloat(invoice.shipping_amount) > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-white/40">Shipping</span>
                            <span className="text-white font-medium">£{parseFloat(invoice.shipping_amount).toFixed(2)}</span>
                        </div>
                    )}
                    {parseFloat(invoice.vat_amount) > 0 && (
                        <div className="flex justify-between text-sm">
                            <span className="text-white/40">VAT</span>
                            <span className="text-white font-medium">£{parseFloat(invoice.vat_amount).toFixed(2)}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-lg font-bold pt-3 border-t border-white/5">
                        <span className="text-white">Total</span>
                        <span className="text-[#FF4A5D]">£{parseFloat(invoice.total_amount).toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Payment Info for unpaid */}
            {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                <div className="bg-[#111] rounded-2xl border border-white/5 p-6">
                    <h3 className="text-sm font-semibold text-white mb-3">Payment Details</h3>
                    <div className="text-sm text-white/40 space-y-1">
                        <p>Please arrange payment via bank transfer to:</p>
                        <div className="bg-[#0a0a0a] rounded-xl p-4 mt-3 space-y-2 text-white/50">
                            <p><span className="text-white/20">Account Name:</span> Fairway Distribution Ltd</p>
                            <p><span className="text-white/20">Sort Code:</span> Contact us for details</p>
                            <p><span className="text-white/20">Reference:</span> {invoice.invoice_number}</p>
                        </div>
                        <p className="mt-3 text-xs text-white/20">Please use your invoice number as the payment reference</p>
                    </div>
                </div>
            )}
        </div>
    );
}
