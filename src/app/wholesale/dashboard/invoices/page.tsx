import pool from '@/lib/db';
import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import Link from 'next/link';
import { Receipt, ArrowRight } from 'lucide-react';

const statusColor: Record<string, string> = {
    unpaid: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    paid: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    overdue: 'bg-red-500/10 text-red-400 border-red-500/20',
    cancelled: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
};

export default async function WholesaleInvoicesPage() {
    const token = await getCustomerCookie();
    const payload = await verifyToken(token!);

    const result = await pool.query(
        `SELECT i.*, q.quote_number
     FROM wholesale_invoices i
     LEFT JOIN wholesale_quotes q ON i.quote_id = q.id
     WHERE i.customer_id = $1
     ORDER BY i.created_at DESC`,
        [payload!.id]
    );

    const invoices = result.rows;

    return (
        <div className="p-6 lg:p-10">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white tracking-tight">Invoices</h1>
                <p className="text-white/40 mt-1 text-sm">View and track your wholesale invoices</p>
            </div>

            {invoices.length === 0 ? (
                <div className="bg-[#111] rounded-2xl border border-white/5 p-16 text-center">
                    <Receipt className="h-12 w-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/30 text-lg font-medium">No invoices yet</p>
                    <p className="text-white/15 text-sm mt-1">Invoices are generated from accepted quotes</p>
                </div>
            ) : (
                <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-white/5 text-[10px] text-white/20 uppercase tracking-widest font-semibold">
                        <div className="col-span-2">Invoice</div>
                        <div className="col-span-2">Quote</div>
                        <div className="col-span-2">Date</div>
                        <div className="col-span-2">Due Date</div>
                        <div className="col-span-2">Total</div>
                        <div className="col-span-1">Status</div>
                        <div className="col-span-1"></div>
                    </div>

                    {invoices.map((invoice: any) => (
                        <Link
                            key={invoice.id}
                            href={`/wholesale/dashboard/invoices/${invoice.id}`}
                            className="grid grid-cols-12 gap-4 px-6 py-5 border-b border-white/5 hover:bg-white/[0.02] transition-colors items-center group"
                        >
                            <div className="col-span-2">
                                <p className="text-sm font-semibold text-white">{invoice.invoice_number}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-white/40">{invoice.quote_number || '—'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-white/40">{new Date(invoice.created_at).toLocaleDateString('en-GB')}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm text-white/40">{invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('en-GB') : '—'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-sm font-semibold text-white">£{parseFloat(invoice.total_amount).toFixed(2)}</p>
                            </div>
                            <div className="col-span-1">
                                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColor[invoice.status] || 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'}`}>
                                    {invoice.status}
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
