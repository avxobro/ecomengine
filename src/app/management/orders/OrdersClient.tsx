'use client';

import { useState } from 'react';
import { Order } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Eye, Package, RefreshCw } from 'lucide-react';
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

interface OrderWithDetails extends Order {
  customer_name: string;
  customer_email: string;
  store_name: string;
  item_count: number;
  is_subscription_order: boolean;
  subscription_id: string | null;
}

interface OrdersClientProps {
  initialOrders: OrderWithDetails[];
}

const statusColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  processing: 'default',
  shipped: 'default',
  delivered: 'default',
  cancelled: 'destructive',
};

export default function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [orders, setOrders] = useState<OrderWithDetails[]>(initialOrders);
  const [filteredOrders, setFilteredOrders] = useState<OrderWithDetails[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/management/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }

      const updatedOrder = await response.json();
      
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      setFilteredOrders(filteredOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      
      // Show success message
      alert(`Order status updated to "${newStatus}". Customer will receive an email notification.`);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const applyFilters = (status: string, search: string) => {
    let filtered = [...orders];

    // Status filter
    if (status !== 'all') {
      filtered = filtered.filter(o => o.status === status);
    }

    // Search filter
    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter(o => 
        o.order_number.toLowerCase().includes(query) ||
        o.customer_name.toLowerCase().includes(query) ||
        o.customer_email.toLowerCase().includes(query) ||
        o.store_name.toLowerCase().includes(query)
      );
    }

    setFilteredOrders(filtered);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    applyFilters(value, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    applyFilters(statusFilter, value);
  };

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + parseFloat(o.total_amount.toString()), 0);

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Orders</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{filteredOrders.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Revenue</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            £{totalRevenue.toFixed(2)}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Pending</h3>
          <p className="text-3xl font-bold text-orange-600 mt-2">
            {orders.filter(o => o.status === 'pending').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Delivered</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {orders.filter(o => o.status === 'delivered').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-4 flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by order number, customer, or store..."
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
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order Number</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'No orders found matching your filters'
                    : 'No orders yet'}
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {order.order_number}
                    </code>
                  </TableCell>
                  <TableCell>
                    {order.is_subscription_order ? (
                      <div className="flex items-center gap-1">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-blue-300">
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Subscription
                        </Badge>
                      </div>
                    ) : (
                      <Badge variant="outline" className="text-gray-600">
                        One-time
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{order.customer_name}</p>
                      <p className="text-xs text-gray-500">{order.customer_email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{order.store_name}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Package className="h-4 w-4" />
                      {order.item_count}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    £{parseFloat(order.total_amount.toString()).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onValueChange={(value) => handleStatusChange(order.id, value)}
                    >
                      <SelectTrigger className="w-32">
                        <Badge variant={statusColors[order.status] || 'secondary'}>
                          {order.status}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('en-GB')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Link href={`/management/orders/${order.id}`}>
                        <Button size="sm" variant="outline" title="View Details">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      {order.is_subscription_order && order.subscription_id && (
                        <Link href={`/management/subscriptions/${order.subscription_id}`}>
                          <Button size="sm" variant="outline" title="View Subscription" className="text-blue-600">
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

