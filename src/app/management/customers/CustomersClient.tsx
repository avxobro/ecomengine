'use client';

import { useState } from 'react';
import { Customer } from '@/lib/types';
import { Eye, Plus } from 'lucide-react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface CustomerWithStats extends Customer {
  order_count: number;
  total_spent: string;
  is_wholesale?: boolean;
}

interface CustomersClientProps {
  initialCustomers: CustomerWithStats[];
}

export default function CustomersClient({ initialCustomers }: CustomersClientProps) {
  const [customers, setCustomers] = useState<CustomerWithStats[]>(initialCustomers);
  const [filteredCustomers, setFilteredCustomers] = useState<CustomerWithStats[]>(initialCustomers);
  const [searchQuery, setSearchQuery] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    is_wholesale: false,
  });

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    
    if (!value) {
      setFilteredCustomers(customers);
      return;
    }

    const query = value.toLowerCase();
    const filtered = customers.filter(c => 
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      (c.phone && c.phone.toLowerCase().includes(query))
    );
    
    setFilteredCustomers(filtered);
  };

  const handleWholesaleToggle = async (customerId: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/management/customers/${customerId}/wholesale`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_wholesale: !currentStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update wholesale status');
      }

      // Update local state
      const updatedCustomers = customers.map(c => 
        c.id === customerId ? { ...c, is_wholesale: !currentStatus } : c
      );
      setCustomers(updatedCustomers);
      
      // Update filtered customers
      const updatedFiltered = filteredCustomers.map(c => 
        c.id === customerId ? { ...c, is_wholesale: !currentStatus } : c
      );
      setFilteredCustomers(updatedFiltered);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/management/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create customer');
      }

      const newCustomer = await response.json();
      
      // Add to customers list
      const customerWithStats = {
        ...newCustomer,
        order_count: 0,
        total_spent: '0.00',
      };
      
      setCustomers([customerWithStats, ...customers]);
      setFilteredCustomers([customerWithStats, ...filteredCustomers]);
      
      // Reset form and close dialog
      setFormData({
        name: '',
        email: '',
        phone: '',
        password: '',
        is_wholesale: false,
      });
      setDialogOpen(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCustomers = filteredCustomers.length;
  const activeCustomers = filteredCustomers.filter(c => c.order_count > 0).length;
  const wholesaleCustomers = filteredCustomers.filter(c => c.is_wholesale).length;
  const totalRevenue = filteredCustomers.reduce((sum, c) => sum + parseFloat(c.total_spent), 0);

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Customers</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{totalCustomers}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Active Customers</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{activeCustomers}</p>
          <p className="text-sm text-gray-500 mt-1">With at least 1 order</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Wholesale Customers</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">{wholesaleCustomers}</p>
          <p className="text-sm text-gray-500 mt-1">With wholesale access</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Customer Lifetime Value</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">£{totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      {/* Search and Actions */}
      <div className="bg-white p-4 rounded-lg shadow mb-4 flex gap-4">
        <Input
          placeholder="Search by name, email, or phone..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="flex-1"
        />
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <form onSubmit={handleCreateCustomer}>
              <DialogHeader>
                <DialogTitle>Create New Customer</DialogTitle>
                <DialogDescription>
                  Add a new customer account. They will be able to log in with the provided credentials.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                
                <div className="grid gap-2">
                  <Label htmlFor="password">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={8}
                  />
                  <p className="text-sm text-gray-500">Minimum 8 characters</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Switch
                    id="is_wholesale"
                    checked={formData.is_wholesale}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_wholesale: checked })}
                  />
                  <Label htmlFor="is_wholesale" className="cursor-pointer">
                    Wholesale Customer
                  </Label>
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating...' : 'Create Customer'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Total Spent</TableHead>
              <TableHead>Wholesale</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  {searchQuery ? 'No customers found matching your search' : 'No customers yet'}
                </TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell className="text-sm">{customer.email}</TableCell>
                  <TableCell className="text-sm">{customer.phone || '-'}</TableCell>
                  <TableCell>
                    {customer.order_count > 0 ? (
                      <Badge variant="default">{customer.order_count}</Badge>
                    ) : (
                      <Badge variant="secondary">0</Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold">
                    £{parseFloat(customer.total_spent).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={customer.is_wholesale || false}
                        onCheckedChange={() => handleWholesaleToggle(customer.id, customer.is_wholesale || false)}
                      />
                      {customer.is_wholesale && (
                        <Badge variant="default" className="bg-blue-600">Wholesale</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {new Date(customer.created_at).toLocaleDateString('en-GB')}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link href={`/management/customers/${customer.id}`}>
                      <Button size="sm" variant="outline" title="View Details">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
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

