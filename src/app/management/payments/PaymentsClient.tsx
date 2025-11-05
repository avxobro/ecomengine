'use client';

import { useState } from 'react';
import { Payment } from '@/lib/types';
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
import { ExternalLink } from 'lucide-react';

interface PaymentWithDetails extends Payment {
  order_number: string;
  customer_name: string;
  customer_email: string;
  store_name: string;
}

interface PaymentsClientProps {
  initialPayments: PaymentWithDetails[];
}

const statusColors: Record<string, 'default' | 'secondary' | 'destructive'> = {
  pending: 'secondary',
  completed: 'default',
  failed: 'destructive',
  refunded: 'secondary',
};

export default function PaymentsClient({ initialPayments }: PaymentsClientProps) {
  const [payments, setPayments] = useState<PaymentWithDetails[]>(initialPayments);
  const [filteredPayments, setFilteredPayments] = useState<PaymentWithDetails[]>(initialPayments);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const applyFilters = (status: string, search: string) => {
    let filtered = [...payments];

    if (status !== 'all') {
      filtered = filtered.filter(p => p.status === status);
    }

    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.order_number.toLowerCase().includes(query) ||
        p.customer_name.toLowerCase().includes(query) ||
        (p.stripe_payment_id && p.stripe_payment_id.toLowerCase().includes(query))
      );
    }

    setFilteredPayments(filtered);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    applyFilters(value, searchQuery);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    applyFilters(statusFilter, value);
  };

  const totalAmount = filteredPayments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);
  const completedAmount = filteredPayments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0);

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Payments</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{filteredPayments.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Amount</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            £{totalAmount.toFixed(2)}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Completed</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">
            £{completedAmount.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-4 flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by order number, customer, or payment ID..."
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
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order Number</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Stripe Payment ID</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'No payments found matching your filters'
                    : 'No payments yet'}
                </TableCell>
              </TableRow>
            ) : (
              filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>
                    <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                      {payment.order_number}
                    </code>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{payment.customer_name}</p>
                      <p className="text-xs text-gray-500">{payment.customer_email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{payment.store_name}</span>
                  </TableCell>
                  <TableCell className="font-semibold">
                    £{parseFloat(payment.amount.toString()).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusColors[payment.status] || 'secondary'}>
                      {payment.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {payment.stripe_payment_id ? (
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {payment.stripe_payment_id.substring(0, 20)}...
                        </code>
                        <a
                          href={`https://dashboard.stripe.com/payments/${payment.stripe_payment_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {new Date(payment.created_at).toLocaleDateString('en-GB')}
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

