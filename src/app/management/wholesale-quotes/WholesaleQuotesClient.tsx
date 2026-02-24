'use client';

import { useState, useEffect } from 'react';
import { FileText, Loader2, ChevronRight, Send, CheckCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface Quote {
    id: string;
    quote_number: string;
    customer_name: string;
    customer_email: string;
    status: string;
    total_amount: string | null;
    item_count: string;
    created_at: string;
}

interface QuoteItem {
    id: string;
    product_name: string;
    product_image: string | null;
    quantity: number;
    unit_price: number | null;
    total_price: number | null;
}

interface QuoteDetail extends Quote {
    notes: string | null;
    admin_notes: string | null;
    valid_until: string | null;
    subtotal: string | null;
    shipping_amount: string | null;
    vat_amount: string | null;
    items: QuoteItem[];
}

const statusColor: Record<string, string> = {
    requested: 'bg-amber-100 text-amber-800',
    quoted: 'bg-blue-100 text-blue-800',
    accepted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800',
    converted: 'bg-purple-100 text-purple-800',
};

export default function WholesaleQuotesClient() {
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedQuote, setSelectedQuote] = useState<QuoteDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Editable fields for pricing
    const [itemPrices, setItemPrices] = useState<Record<string, string>>({});
    const [shippingAmount, setShippingAmount] = useState('0');
    const [vatAmount, setVatAmount] = useState('0');
    const [validUntil, setValidUntil] = useState('');
    const [adminNotes, setAdminNotes] = useState('');

    useEffect(() => {
        fetchQuotes();
    }, []);

    const fetchQuotes = async () => {
        try {
            const res = await fetch('/api/management/wholesale-quotes');
            const data = await res.json();
            setQuotes(data);
        } catch (error) {
            toast.error('Failed to load quotes');
        } finally {
            setLoading(false);
        }
    };

    const openQuote = async (quoteId: string) => {
        setDetailLoading(true);
        try {
            const res = await fetch(`/api/management/wholesale-quotes/${quoteId}`);
            const data: QuoteDetail = await res.json();
            setSelectedQuote(data);

            // Populate editable fields
            const prices: Record<string, string> = {};
            data.items.forEach((item: QuoteItem) => {
                prices[item.id] = item.unit_price ? String(item.unit_price) : '';
            });
            setItemPrices(prices);
            setShippingAmount(data.shipping_amount || '0');
            setVatAmount(data.vat_amount || '0');
            setValidUntil(data.valid_until ? new Date(data.valid_until).toISOString().split('T')[0] : '');
            setAdminNotes(data.admin_notes || '');
        } catch (error) {
            toast.error('Failed to load quote details');
        } finally {
            setDetailLoading(false);
        }
    };

    const sendQuote = async () => {
        if (!selectedQuote) return;
        setSaving(true);

        try {
            // Validate all items have prices
            const items = selectedQuote.items.map(item => ({
                id: item.id,
                unit_price: parseFloat(itemPrices[item.id] || '0'),
                quantity: item.quantity,
            }));

            if (items.some(i => !i.unit_price || i.unit_price <= 0)) {
                toast.error('Please set a price for all items');
                setSaving(false);
                return;
            }

            if (!validUntil) {
                toast.error('Please set a validity date');
                setSaving(false);
                return;
            }

            const res = await fetch(`/api/management/wholesale-quotes/${selectedQuote.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'quoted',
                    items,
                    shipping_amount: shippingAmount,
                    vat_amount: vatAmount,
                    valid_until: validUntil,
                    admin_notes: adminNotes,
                }),
            });

            if (!res.ok) throw new Error('Failed to send quote');

            toast.success('Quote sent to customer!');
            setSelectedQuote(null);
            fetchQuotes();
        } catch (error) {
            toast.error('Failed to send quote');
        } finally {
            setSaving(false);
        }
    };

    const convertToInvoice = async () => {
        if (!selectedQuote) return;
        setSaving(true);

        try {
            const res = await fetch(`/api/management/wholesale-quotes/${selectedQuote.id}/convert`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
                }),
            });

            if (!res.ok) throw new Error('Failed to convert');

            toast.success('Invoice created from quote!');
            setSelectedQuote(null);
            fetchQuotes();
        } catch (error) {
            toast.error('Failed to convert to invoice');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
    }

    // Detail View
    if (selectedQuote) {
        return (
            <div>
                <button onClick={() => setSelectedQuote(null)} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">
                    ← Back to Quotes
                </button>

                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{selectedQuote.quote_number}</h1>
                        <p className="text-gray-500 text-sm mt-1">
                            From {selectedQuote.customer_name} ({selectedQuote.customer_email}) · {new Date(selectedQuote.created_at).toLocaleDateString('en-GB')}
                        </p>
                    </div>
                    <span className={`text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full ${statusColor[selectedQuote.status] || 'bg-gray-100 text-gray-800'}`}>
                        {selectedQuote.status}
                    </span>
                </div>

                {selectedQuote.notes && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                        <p className="text-xs font-semibold text-amber-800 uppercase mb-1">Customer Notes</p>
                        <p className="text-sm text-amber-700">{selectedQuote.notes}</p>
                    </div>
                )}

                {/* Line Items with Pricing */}
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">
                        <div className="col-span-5">Product</div>
                        <div className="col-span-2">Quantity</div>
                        <div className="col-span-2">Unit Price</div>
                        <div className="col-span-3">Line Total</div>
                    </div>
                    {selectedQuote.items.map((item: QuoteItem) => {
                        const price = parseFloat(itemPrices[item.id] || '0');
                        const lineTotal = price * item.quantity;
                        return (
                            <div key={item.id} className="grid grid-cols-12 gap-4 px-4 py-4 border-b border-gray-100 items-center">
                                <div className="col-span-5 text-sm font-medium text-gray-900">{item.product_name}</div>
                                <div className="col-span-2 text-sm text-gray-600">{item.quantity}</div>
                                <div className="col-span-2">
                                    {selectedQuote.status === 'requested' ? (
                                        <div className="flex items-center gap-1">
                                            <span className="text-gray-400">£</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={itemPrices[item.id] || ''}
                                                onChange={(e) => setItemPrices({ ...itemPrices, [item.id]: e.target.value })}
                                                className="w-20 border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                placeholder="0.00"
                                            />
                                        </div>
                                    ) : (
                                        <span className="text-sm text-gray-900">£{item.unit_price ? parseFloat(String(item.unit_price)).toFixed(2) : '—'}</span>
                                    )}
                                </div>
                                <div className="col-span-3 text-sm font-semibold text-gray-900">
                                    {price > 0 ? `£${lineTotal.toFixed(2)}` : '—'}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Shipping, VAT & Validity (only for 'requested' status) */}
                {selectedQuote.status === 'requested' && (
                    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4">Quote Settings</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="text-xs text-gray-500 font-medium uppercase mb-1 block">Shipping (£)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={shippingAmount}
                                    onChange={(e) => setShippingAmount(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-medium uppercase mb-1 block">VAT (£)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={vatAmount}
                                    onChange={(e) => setVatAmount(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-medium uppercase mb-1 block">Valid Until</label>
                                <input
                                    type="date"
                                    value={validUntil}
                                    onChange={(e) => setValidUntil(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="text-xs text-gray-500 font-medium uppercase mb-1 block">Admin Notes (internal)</label>
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                rows={2}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"
                                placeholder="Internal notes..."
                            />
                        </div>
                    </div>
                )}

                {/* Totals for non-requested */}
                {selectedQuote.total_amount && selectedQuote.status !== 'requested' && (
                    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                        <div className="space-y-2 text-sm max-w-xs ml-auto">
                            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium">£{parseFloat(selectedQuote.subtotal!).toFixed(2)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className="font-medium">£{parseFloat(selectedQuote.shipping_amount!).toFixed(2)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">VAT</span><span className="font-medium">£{parseFloat(selectedQuote.vat_amount!).toFixed(2)}</span></div>
                            <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span>£{parseFloat(selectedQuote.total_amount).toFixed(2)}</span></div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                    {selectedQuote.status === 'requested' && (
                        <button
                            onClick={sendQuote}
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                            Send Quote to Customer
                        </button>
                    )}
                    {selectedQuote.status === 'accepted' && (
                        <button
                            onClick={convertToInvoice}
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                            Convert to Invoice
                        </button>
                    )}
                </div>
            </div>
        );
    }

    // List View
    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Wholesale Quotes</h1>
                    <p className="text-gray-500 text-sm mt-1">View and price customer quote requests</p>
                </div>
                <button onClick={fetchQuotes} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                    <RefreshCw className="h-4 w-4" /> Refresh
                </button>
            </div>

            {quotes.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg p-16 text-center">
                    <FileText className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">No wholesale quotes yet</p>
                </div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">
                        <div className="col-span-2">Quote</div>
                        <div className="col-span-3">Customer</div>
                        <div className="col-span-2">Date</div>
                        <div className="col-span-1">Items</div>
                        <div className="col-span-2">Total</div>
                        <div className="col-span-1">Status</div>
                        <div className="col-span-1"></div>
                    </div>
                    {quotes.map((quote) => (
                        <button
                            key={quote.id}
                            onClick={() => openQuote(quote.id)}
                            className="w-full grid grid-cols-12 gap-4 px-4 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center text-left"
                        >
                            <div className="col-span-2 text-sm font-semibold text-gray-900">{quote.quote_number}</div>
                            <div className="col-span-3">
                                <p className="text-sm text-gray-900">{quote.customer_name}</p>
                                <p className="text-xs text-gray-400">{quote.customer_email}</p>
                            </div>
                            <div className="col-span-2 text-sm text-gray-500">{new Date(quote.created_at).toLocaleDateString('en-GB')}</div>
                            <div className="col-span-1 text-sm text-gray-500">{quote.item_count}</div>
                            <div className="col-span-2 text-sm font-semibold text-gray-900">
                                {quote.total_amount ? `£${parseFloat(quote.total_amount).toFixed(2)}` : '—'}
                            </div>
                            <div className="col-span-1">
                                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full ${statusColor[quote.status] || 'bg-gray-100 text-gray-800'}`}>
                                    {quote.status}
                                </span>
                            </div>
                            <div className="col-span-1 flex justify-end">
                                <ChevronRight className="h-4 w-4 text-gray-300" />
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
