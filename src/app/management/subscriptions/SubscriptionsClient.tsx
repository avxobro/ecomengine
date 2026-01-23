'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Eye, Pause, Play, X, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Subscription {
  id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  product_name: string;
  store_name: string;
  store_slug: string;
  pack_size: number;
  quantity: number;
  price: string;
  status: string;
  interval_days: number;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  created_at: string;
  total_deliveries: number;
}

interface SubscriptionsClientProps {
  initialSubscriptions: Subscription[];
  stats: {
    total: number;
    active: number;
    paused: number;
    cancelled: number;
    mrr: number;
  };
}

const statusColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  active: 'default',
  paused: 'secondary',
  cancelled: 'destructive',
  past_due: 'destructive',
};

export default function SubscriptionsClient({ initialSubscriptions, stats: initialStats }: SubscriptionsClientProps) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(initialSubscriptions);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>(initialSubscriptions);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionDialog, setActionDialog] = useState<{ id: string; action: string; name: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const applyFilters = (status: string, store: string, search: string) => {
    let filtered = [...subscriptions];

    // Status filter
    if (status !== 'all') {
      filtered = filtered.filter(s => s.status === status);
    }

    // Store filter
    if (store !== 'all') {
      filtered = filtered.filter(s => s.store_slug === store);
    }

    // Search filter
    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter(s => 
        s.customer_name.toLowerCase().includes(query) ||
        s.customer_email.toLowerCase().includes(query) ||
        s.product_name.toLowerCase().includes(query)
      );
    }

    setFilteredSubscriptions(filtered);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    applyFilters(value, storeFilter, searchQuery);
  };

  const handleStoreFilterChange = (value: string) => {
    setStoreFilter(value);
    applyFilters(statusFilter, value, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    applyFilters(statusFilter, storeFilter, value);
  };

  const handleAction = (id: string, action: string, name: string) => {
    setActionDialog({ id, action, name });
  };

  const confirmAction = async () => {
    if (!actionDialog) return;

    setActionLoading(true);
    try {
      const response = await fetch(`/api/management/subscriptions/${actionDialog.id}/${actionDialog.action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: actionDialog.action === 'cancel' 
          ? JSON.stringify({ cancelImmediately: false })
          : undefined,
      });

      if (response.ok) {
        // Refresh page to get updated data
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to perform action');
      }
    } catch (error) {
      console.error('Action error:', error);
      alert('An error occurred');
    } finally {
      setActionLoading(false);
      setActionDialog(null);
    }
  };

  const uniqueStores = Array.from(new Set(subscriptions.map(s => s.store_slug)));

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Subscriptions</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{initialStats.total}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Active</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">{initialStats.active}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Paused</h3>
          <p className="text-3xl font-bold text-yellow-600 mt-2">{initialStats.paused}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Cancelled</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">{initialStats.cancelled}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">MRR</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            £{initialStats.mrr.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">Monthly Recurring Revenue</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-4 flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by customer or product..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
        
        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="past_due">Past Due</SelectItem>
          </SelectContent>
        </Select>

        <Select value={storeFilter} onValueChange={handleStoreFilterChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by store" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stores</SelectItem>
            {uniqueStores.map(store => (
              <SelectItem key={store} value={store}>
                {store.charAt(0).toUpperCase() + store.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Deliveries</TableHead>
              <TableHead>Next Delivery</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubscriptions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                  {searchQuery || statusFilter !== 'all' || storeFilter !== 'all'
                    ? 'No subscriptions found matching your filters'
                    : 'No subscriptions yet'}
                </TableCell>
              </TableRow>
            ) : (
              filteredSubscriptions.map((subscription) => {
                const productDisplay = `${subscription.product_name} (${subscription.pack_size}-pack)`;

                return (
                  <TableRow key={subscription.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{subscription.customer_name}</p>
                        <p className="text-xs text-gray-500">{subscription.customer_email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">{productDisplay}</p>
                        <p className="text-xs text-gray-500">Qty: {subscription.quantity}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm capitalize">{subscription.store_name}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">Every {subscription.interval_days} days</span>
                    </TableCell>
                    <TableCell className="font-semibold">
                      £{parseFloat(subscription.price).toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">{subscription.total_deliveries}</span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {subscription.status === 'active' && !subscription.cancel_at_period_end ? (
                        new Date(subscription.current_period_end).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })
                      ) : subscription.cancel_at_period_end ? (
                        <span className="text-orange-600 font-medium">Cancelling</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusColors[subscription.status] || 'secondary'}>
                        {subscription.status}
                      </Badge>
                      {subscription.cancel_at_period_end && (
                        <Badge variant="outline" className="ml-1 text-orange-600 border-orange-600">
                          Ending
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Link href={`/management/subscriptions/${subscription.id}`}>
                          <Button size="sm" variant="outline" title="View Details">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        
                        {subscription.status === 'active' && !subscription.cancel_at_period_end && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              title="Pause"
                              onClick={() => handleAction(subscription.id, 'pause', subscription.customer_name)}
                            >
                              <Pause className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              title="Cancel"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleAction(subscription.id, 'cancel', subscription.customer_name)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        
                        {subscription.status === 'paused' && (
                          <Button
                            size="sm"
                            variant="outline"
                            title="Resume"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => handleAction(subscription.id, 'resume', subscription.customer_name)}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}

                        {subscription.cancel_at_period_end && (
                          <Button
                            size="sm"
                            variant="outline"
                            title="Resume"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => handleAction(subscription.id, 'resume', subscription.customer_name)}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Action Confirmation Dialog */}
      <AlertDialog open={!!actionDialog} onOpenChange={() => setActionDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionDialog?.action === 'cancel' && 'Cancel Subscription?'}
              {actionDialog?.action === 'pause' && 'Pause Subscription?'}
              {actionDialog?.action === 'resume' && 'Resume Subscription?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionDialog?.action === 'cancel' && 
                `This will cancel ${actionDialog.name}'s subscription at the end of the current billing period.`}
              {actionDialog?.action === 'pause' && 
                `This will pause ${actionDialog.name}'s subscription. They can resume it anytime.`}
              {actionDialog?.action === 'resume' && 
                `This will resume ${actionDialog.name}'s subscription and they will be charged on the next billing date.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmAction}
              disabled={actionLoading}
              className={actionDialog?.action === 'cancel' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              {actionLoading ? 'Processing...' : 'Confirm'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
