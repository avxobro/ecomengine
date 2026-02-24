'use client';

import { useState, useEffect } from 'react';
import { Receipt, Loader2, ChevronRight, RefreshCw, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Invoice {
    id: string;
    invoice_number: string;
    quote_number: string | null;
    customer_name: string;
    customer_email: string;
    status: string;
    total_amount: string;
    due_date: string | null;
    paid_at: string | null;
    created_at: string;
}

const statusColor: Record<string, string> = {
    unpaid: 'bg-amber-100 text-amber-800',
    paid: 'bg-green-100 text-green-800',
    overdue: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
};

export default function WholesaleInvoicesClient() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('');
    const [paymentReference, setPaymentReference] = useState('');

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const res = await fetch('/api/management/wholesale-invoices');
            const data = await res.json();
            setInvoices(data);
        } catch (error) {
            toast.error('Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    const openInvoice = async (invoiceId: string) => {
        setDetailLoading(true);
        try {
            const res = await fetch(`/api/management/wholesale-invoices/${invoiceId}`);
            const data = await res.json();
            setSelectedInvoice(data);
            setPaymentMethod(data.payment_method || '');
            setPaymentReference(data.payment_reference || '');
        } catch (error) {
            toast.error('Failed to load invoice');
        } finally {
            setDetailLoading(false);
        }
    };

    const markAsPaid = async () => {
        if (!selectedInvoice) return;
        setSaving(true);

        try {
            const res = await fetch(`/api/management/wholesale-invoices/${selectedInvoice.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'paid',
                    payment_method: paymentMethod,
                    payment_reference: paymentReference,
                }),
            });

            if (!res.ok) throw new Error('Failed to update');

            toast.success('Invoice marked as paid!');
            setSelectedInvoice(null);
            fetchInvoices();
        } catch (error) {
            toast.error('Failed to update invoice');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>;
    }

    // Detail View
    if (selectedInvoice) {
        return (
            <div>
                <button onClick={() => setSelectedInvoice(null)} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center gap-1">
                    ← Back to Invoices
                </button>

                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{selectedInvoice.invoice_number}</h1>
                        <p className="text-gray-500 text-sm mt-1">
                            {selectedInvoice.customer_name} ({selectedInvoice.customer_email})
                            {selectedInvoice.quote_number && ` · Quote: ${selectedInvoice.quote_number}`}
                        </p>
                    </div>
                    <span className={`text-xs font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full ${statusColor[selectedInvoice.status] || 'bg-gray-100 text-gray-800'}`}>
                        {selectedInvoice.status}
                    </span>
                </div>

                {/* Items */}
                {selectedInvoice.items && selectedInvoice.items.length > 0 && (
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-6">
                        <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">
                            <div className="col-span-6">Product</div>
                            <div className="col-span-2">Qty</div>
                            <div className="col-span-2">Unit Price</div>
                            <div className="col-span-2 text-right">Total</div>
                        </div>
                        {selectedInvoice.items.map((item: any) => (
                            <div key={item.id} className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-gray-100 items-center">
                                <div className="col-span-6 text-sm text-gray-900">{item.product_name}</div>
                                <div className="col-span-2 text-sm text-gray-500">{item.quantity}</div>
                                <div className="col-span-2 text-sm text-gray-500">£{parseFloat(item.unit_price).toFixed(2)}</div>
                                <div className="col-span-2 text-sm font-semibold text-gray-900 text-right">£{parseFloat(item.total_price).toFixed(2)}</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Totals */}
                <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                    <div className="space-y-2 text-sm max-w-xs ml-auto">
                        <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="font-medium">£{parseFloat(selectedInvoice.subtotal).toFixed(2)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">Shipping</span><span className="font-medium">£{parseFloat(selectedInvoice.shipping_amount).toFixed(2)}</span></div>
                        <div className="flex justify-between"><span className="text-gray-500">VAT</span><span className="font-medium">£{parseFloat(selectedInvoice.vat_amount).toFixed(2)}</span></div>
                        <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span>£{parseFloat(selectedInvoice.total_amount).toFixed(2)}</span></div>
                    </div>
                </div>

                {/* Mark as Paid */}
                {selectedInvoice.status === 'unpaid' && (
                    <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4">Mark as Paid</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="text-xs text-gray-500 font-medium uppercase mb-1 block">Payment Method</label>
                                <input
                                    type="text"
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="e.g. Bank Transfer, Cash"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 font-medium uppercase mb-1 block">Payment Reference</label>
                                <input
                                    type="text"
                                    value={paymentReference}
                                    onChange={(e) => setPaymentReference(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="Transaction reference"
                                />
                            </div>
                        </div>
                        <button
                            onClick={markAsPaid}
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors disabled:opacity-50"
                        >
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                            Confirm Payment Received
                        </button>
                    </div>
                )}

                {/* Paid info */}
                {selectedInvoice.status === 'paid' && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-green-800">✓ Payment received</p>
                        {selectedInvoice.paid_at && <p className="text-xs text-green-600 mt-1">Paid on {new Date(selectedInvoice.paid_at).toLocaleDateString('en-GB')}</p>}
                        {selectedInvoice.payment_method && <p className="text-xs text-green-600">Method: {selectedInvoice.payment_method}</p>}
                        {selectedInvoice.payment_reference && <p className="text-xs text-green-600">Reference: {selectedInvoice.payment_reference}</p>}
                    </div>
                )}
            </div>
        );
    }

    // List View
    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Wholesale Invoices</h1>
                    <p className="text-gray-500 text-sm mt-1">Track payments and manage invoices</p>
                </div>
                <button onClick={fetchInvoices} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                    <RefreshCw className="h-4 w-4" /> Refresh
                </button>
            </div>

            {invoices.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded-lg p-16 text-center">
                    <Receipt className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">No invoices yet</p>
                    <p className="text-gray-400 text-sm mt-1">Convert accepted quotes to create invoices</p>
                </div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase">
                        <div className="col-span-2">Invoice</div>
                        <div className="col-span-3">Customer</div>
                        <div className="col-span-2">Date</div>
                        <div className="col-span-2">Total</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-1"></div>
                    </div>
                    {invoices.map((invoice) => (
                        <button
                            key={invoice.id}
                            onClick={() => openInvoice(invoice.id)}
                            className="w-full grid grid-cols-12 gap-4 px-4 py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors items-center text-left"
                        >
                            <div className="col-span-2 text-sm font-semibold text-gray-900">{invoice.invoice_number}</div>
                            <div className="col-span-3">
                                <p className="text-sm text-gray-900">{invoice.customer_name}</p>
                                <p className="text-xs text-gray-400">{invoice.customer_email}</p>
                            </div>
                            <div className="col-span-2 text-sm text-gray-500">{new Date(invoice.created_at).toLocaleDateString('en-GB')}</div>
                            <div className="col-span-2 text-sm font-semibold text-gray-900">£{parseFloat(invoice.total_amount).toFixed(2)}</div>
                            <div className="col-span-2">
                                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-full ${statusColor[invoice.status] || 'bg-gray-100 text-gray-800'}`}>
                                    {invoice.status}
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
