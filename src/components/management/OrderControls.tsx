'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
// Using a simple alert for now as I don't see a Toast provider exposed easily in the file list, 
// but if 'sonner' is there I could use strict toast. 
// I saw 'sonner.tsx' so I will try to use it if I can finding the import. 
// Usually: import { toast } from 'sonner';
import { toast } from 'sonner';

interface OrderControlsProps {
    orderId: string;
    orderStatus: string;
    paymentStatus?: string;
    paymentTotal: number;
    stripePaymentId?: string;
}

export function OrderControls({
    orderId,
    orderStatus,
    paymentStatus,
    paymentTotal,
    stripePaymentId,
}: OrderControlsProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [refundAmount, setRefundAmount] = useState<string>(paymentTotal.toString());
    const [refundReason, setRefundReason] = useState('');
    const [isRefundOpen, setIsRefundOpen] = useState(false);
    const [isCancelOpen, setIsCancelOpen] = useState(false);

    const handleRefund = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/management/orders/${orderId}/refund`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: parseFloat(refundAmount),
                    reason: refundReason,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to refund');
            }

            toast.success('Refund processed successfully');
            setIsRefundOpen(false);
            router.refresh();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/management/orders/${orderId}/cancel`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    restock: true,
                    refund: true, // Default to true as per manual
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to cancel');
            }

            toast.success('Order cancelled and refunded');
            setIsCancelOpen(false);
            router.refresh();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    if (orderStatus === 'cancelled') {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-2 text-red-700">
                <span className="font-semibold">Order Cancelled</span>
                <span>- No further actions available.</span>
            </div>
        );
    }

    return (
        <div className="flex gap-3 mb-6">
            {/* Refund Dialog */}
            <Dialog open={isRefundOpen} onOpenChange={setIsRefundOpen}>
                <DialogTrigger asChild>
                    <Button variant="outline">Request Refund</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Process Refund</DialogTitle>
                        <DialogDescription>
                            Refunds are processed immediately via Stripe.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="amount">Amount (£)</Label>
                            <Input
                                id="amount"
                                type="number"
                                value={refundAmount}
                                onChange={(e) => setRefundAmount(e.target.value)}
                                max={paymentTotal}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="reason">Reason (Optional)</Label>
                            <Input
                                id="reason"
                                value={refundReason}
                                onChange={(e) => setRefundReason(e.target.value)}
                                placeholder="Customer request, Damaged item..."
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsRefundOpen(false)}>Cancel</Button>
                        <Button onClick={handleRefund} disabled={loading}>
                            {loading ? 'Processing...' : 'Issue Refund'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Cancel Dialog */}
            <Dialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
                <DialogTrigger asChild>
                    <Button variant="destructive">Cancel Order</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Order</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to cancel this order? This action will:
                            <ul className="list-disc list-inside mt-2">
                                <li>Mark order as Cancelled</li>
                                <li>Restock inventory items</li>
                                <li>Automatically refund the customer (if paid)</li>
                            </ul>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCancelOpen(false)}>Back</Button>
                        <Button variant="destructive" onClick={handleCancel} disabled={loading}>
                            {loading ? 'Cancelling...' : 'Confirm Cancel'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
