import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';
import Link from 'next/link';
import { FileText, Receipt, Package, TrendingUp, ArrowRight, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default async function WholesaleDashboardPage() {
  const token = await getCustomerCookie();
  const payload = await verifyToken(token!);

  // Get quote stats
  const quotesResult = await pool.query(
    `SELECT 
       COUNT(*) FILTER (WHERE status = 'requested') as pending_quotes,
       COUNT(*) FILTER (WHERE status = 'quoted') as awaiting_response,
       COUNT(*) as total_quotes
     FROM wholesale_quotes WHERE customer_id = $1`,
    [payload!.id]
  );

  // Get invoice stats
  const invoicesResult = await pool.query(
    `SELECT 
       COUNT(*) FILTER (WHERE status = 'unpaid') as unpaid_invoices,
       COUNT(*) as total_invoices,
       COALESCE(SUM(total_amount) FILTER (WHERE status = 'paid'), 0) as total_paid
     FROM wholesale_invoices WHERE customer_id = $1`,
    [payload!.id]
  );

  // Get available wholesale products count
  const productsResult = await pool.query(
    'SELECT COUNT(*) as count FROM products WHERE is_wholesale = true'
  );

  // Get recent quotes
  const recentQuotesResult = await pool.query(
    `SELECT id, quote_number, status, total_amount, created_at
     FROM wholesale_quotes 
     WHERE customer_id = $1 
     ORDER BY created_at DESC LIMIT 5`,
    [payload!.id]
  );

  // Get recent invoices
  const recentInvoicesResult = await pool.query(
    `SELECT id, invoice_number, status, total_amount, due_date, created_at
     FROM wholesale_invoices 
     WHERE customer_id = $1 
     ORDER BY created_at DESC LIMIT 5`,
    [payload!.id]
  );

  const quotes = quotesResult.rows[0];
  const invoices = invoicesResult.rows[0];
  const productsCount = productsResult.rows[0].count;
  const customerName = (payload as any).name || 'Customer';
  const recentQuotes = recentQuotesResult.rows;
  const recentInvoices = recentInvoicesResult.rows;

  const statusColor: Record<string, string> = {
    requested: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    quoted: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    accepted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    expired: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    converted: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    unpaid: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    paid: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    overdue: 'bg-red-500/10 text-red-400 border-red-500/20',
  };

  return (
    <div className="p-6 lg:p-10">
      {/* Welcome */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back, {customerName}</h1>
        <p className="text-white/40 mt-1 text-sm">Here's your wholesale account overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
        <div className="bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
              <Clock className="h-5 w-5 text-amber-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{quotes.pending_quotes}</p>
          <p className="text-xs text-white/30 mt-1 font-medium uppercase tracking-wider">Pending Quotes</p>
        </div>

        <div className="bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
              <FileText className="h-5 w-5 text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{quotes.awaiting_response}</p>
          <p className="text-xs text-white/30 mt-1 font-medium uppercase tracking-wider">Awaiting Your Response</p>
        </div>

        <div className="bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <Receipt className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">{invoices.total_invoices}</p>
          <p className="text-xs text-white/30 mt-1 font-medium uppercase tracking-wider">Total Invoices</p>
        </div>

        <div className="bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-purple-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-white">£{parseFloat(invoices.total_paid).toFixed(0)}</p>
          <p className="text-xs text-white/30 mt-1 font-medium uppercase tracking-wider">Total Spent</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Link href="/wholesale/dashboard/products" className="group bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-[#FF4A5D]/30 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#FF4A5D]/10 rounded-xl flex items-center justify-center group-hover:bg-[#FF4A5D]/20 transition-colors">
                <Package className="h-6 w-6 text-[#FF4A5D]" />
              </div>
              <div>
                <p className="font-semibold text-white">Browse Products</p>
                <p className="text-xs text-white/30">{productsCount} items available</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-white/10 group-hover:text-[#FF4A5D] group-hover:translate-x-1 transition-all" />
          </div>
        </Link>

        <Link href="/wholesale/dashboard/quotes" className="group bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-blue-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <p className="font-semibold text-white">View Quotes</p>
                <p className="text-xs text-white/30">{quotes.total_quotes} total quotes</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-white/10 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
          </div>
        </Link>

        <Link href="/wholesale/dashboard/invoices" className="group bg-[#111] rounded-2xl border border-white/5 p-6 hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                <Receipt className="h-6 w-6 text-emerald-400" />
              </div>
              <div>
                <p className="font-semibold text-white">View Invoices</p>
                <p className="text-xs text-white/30">{invoices.unpaid_invoices} unpaid</p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-white/10 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </div>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quotes */}
        <div className="bg-[#111] rounded-2xl border border-white/5 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Recent Quotes</h2>
            <Link href="/wholesale/dashboard/quotes" className="text-xs text-white/30 hover:text-white/60 transition-colors">View all →</Link>
          </div>
          {recentQuotes.length === 0 ? (
            <p className="text-sm text-white/20 text-center py-8">No quotes yet. Browse products to request your first quote.</p>
          ) : (
            <div className="space-y-3">
              {recentQuotes.map((quote: any) => (
                <Link key={quote.id} href={`/wholesale/dashboard/quotes/${quote.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-white/20" />
                    <div>
                      <p className="text-sm font-medium text-white">{quote.quote_number}</p>
                      <p className="text-[11px] text-white/30">{new Date(quote.created_at).toLocaleDateString('en-GB')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {quote.total_amount && <span className="text-sm font-semibold text-white/60">£{parseFloat(quote.total_amount).toFixed(2)}</span>}
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColor[quote.status] || 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'}`}>
                      {quote.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Invoices */}
        <div className="bg-[#111] rounded-2xl border border-white/5 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Recent Invoices</h2>
            <Link href="/wholesale/dashboard/invoices" className="text-xs text-white/30 hover:text-white/60 transition-colors">View all →</Link>
          </div>
          {recentInvoices.length === 0 ? (
            <p className="text-sm text-white/20 text-center py-8">No invoices yet. Invoices are generated from accepted quotes.</p>
          ) : (
            <div className="space-y-3">
              {recentInvoices.map((invoice: any) => (
                <Link key={invoice.id} href={`/wholesale/dashboard/invoices/${invoice.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
                  <div className="flex items-center gap-3">
                    <Receipt className="h-4 w-4 text-white/20" />
                    <div>
                      <p className="text-sm font-medium text-white">{invoice.invoice_number}</p>
                      <p className="text-[11px] text-white/30">{new Date(invoice.created_at).toLocaleDateString('en-GB')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-white/60">£{parseFloat(invoice.total_amount).toFixed(2)}</span>
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border ${statusColor[invoice.status] || 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20'}`}>
                      {invoice.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
