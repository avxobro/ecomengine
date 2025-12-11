'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Heart, Plus, Edit, Trash2, Globe, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

interface Charity {
  id: string;
  store_id: string | null;
  name: string;
  description: string | null;
  percentage: number;
  charity_number: string | null;
  website_url: string | null;
  logo_url: string | null;
  is_active: boolean;
  display_order: number;
  store_name: string | null;
  created_at: string;
}

interface Store {
  id: string;
  name: string;
}

export default function CharitiesClient() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [storesLoading, setStoresLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCharity, setEditingCharity] = useState<Charity | null>(null);
  const [formData, setFormData] = useState({
    store_id: '',
    name: '',
    description: '',
    percentage: '',
    charity_number: '',
    website_url: '',
    logo_url: '',
    is_active: true,
    display_order: 0,
  });

  useEffect(() => {
    fetchCharities();
    fetchStores();
  }, []);

  const fetchCharities = async () => {
    try {
      const response = await fetch('/api/management/charities');
      if (response.ok) {
        const data = await response.json();
        setCharities(data.charities);
      } else {
        toast.error('Failed to load charities');
      }
    } catch (error) {
      toast.error('Error loading charities');
    } finally {
      setLoading(false);
    }
  };

  const fetchStores = async () => {
    try {
      setStoresLoading(true);
      const response = await fetch('/api/management/stores');
      if (response.ok) {
        const data = await response.json();
        setStores(data.stores || []);
      } else {
        console.error('Failed to fetch stores');
        setStores([]);
      }
    } catch (error) {
      console.error('Error loading stores:', error);
      setStores([]);
    } finally {
      setStoresLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.store_id || !formData.percentage) {
      toast.error('Please fill in all required fields');
      return;
    }

    const percentage = parseFloat(formData.percentage);
    if (percentage <= 0 || percentage > 100) {
      toast.error('Percentage must be between 0.01 and 100');
      return;
    }

    try {
      const url = editingCharity 
        ? `/api/management/charities/${editingCharity.id}`
        : '/api/management/charities';
      
      const method = editingCharity ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          percentage: percentage,
          display_order: parseInt(formData.display_order.toString()) || 0,
        }),
      });

      if (response.ok) {
        toast.success(editingCharity ? 'Charity updated!' : 'Charity created!');
        setDialogOpen(false);
        resetForm();
        fetchCharities();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to save charity');
      }
    } catch (error) {
      toast.error('Error saving charity');
    }
  };

  const handleEdit = (charity: Charity) => {
    setEditingCharity(charity);
    setFormData({
      store_id: charity.store_id || 'all', // Handle null store_id as "all"
      name: charity.name,
      description: charity.description || '',
      percentage: charity.percentage.toString(),
      charity_number: charity.charity_number || '',
      website_url: charity.website_url || '',
      logo_url: charity.logo_url || '',
      is_active: charity.is_active,
      display_order: charity.display_order,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this charity?')) return;

    try {
      const response = await fetch(`/api/management/charities/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Charity deleted');
        fetchCharities();
      } else {
        toast.error('Failed to delete charity');
      }
    } catch (error) {
      toast.error('Error deleting charity');
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/management/charities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !isActive }),
      });

      if (response.ok) {
        toast.success(`Charity ${!isActive ? 'activated' : 'deactivated'}`);
        fetchCharities();
      } else {
        toast.error('Failed to update charity status');
      }
    } catch (error) {
      toast.error('Error updating charity status');
    }
  };

  const resetForm = () => {
    setFormData({
      store_id: '',
      name: '',
      description: '',
      percentage: '',
      charity_number: '',
      website_url: '',
      logo_url: '',
      is_active: true,
      display_order: 0,
    });
    setEditingCharity(null);
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Charity Partnerships
            </CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Add Charity
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingCharity ? 'Edit Charity' : 'Add New Charity'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Store *
                      </label>
                      <Select
                        value={formData.store_id}
                        onValueChange={(value) => handleChange('store_id', value)}
                        disabled={storesLoading}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={storesLoading ? "Loading stores..." : "Select store"} />
                        </SelectTrigger>
                        <SelectContent>
                          {stores && stores.length > 0 ? (
                            <>
                              <SelectItem value="all">
                                All Stores
                              </SelectItem>
                              {stores.map((store) => (
                                <SelectItem key={store.id} value={store.id}>
                                  {store.name}
                                </SelectItem>
                              ))}
                            </>
                          ) : (
                            <SelectItem value="no-stores" disabled>
                              {storesLoading ? "Loading..." : "No stores available"}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Charity Name *
                      </label>
                      <Input
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="e.g., Cancer Research UK"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Description
                    </label>
                    <Textarea
                      value={formData.description}
                      onChange={(e) => handleChange('description', e.target.value)}
                      placeholder="Brief description of the charity and their mission"
                      rows={3}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Donation Percentage * (%)
                      </label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0.01"
                        max="100"
                        value={formData.percentage}
                        onChange={(e) => handleChange('percentage', e.target.value)}
                        placeholder="e.g., 2.5"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Percentage of subtotal (excl. VAT & shipping) to donate
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Charity Number
                      </label>
                      <Input
                        value={formData.charity_number}
                        onChange={(e) => handleChange('charity_number', e.target.value)}
                        placeholder="e.g., 1089464"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Website URL
                      </label>
                      <Input
                        type="url"
                        value={formData.website_url}
                        onChange={(e) => handleChange('website_url', e.target.value)}
                        placeholder="https://www.charity.org"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Logo URL
                      </label>
                      <Input
                        type="url"
                        value={formData.logo_url}
                        onChange={(e) => handleChange('logo_url', e.target.value)}
                        placeholder="https://example.com/logo.png"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Display Order
                      </label>
                      <Input
                        type="number"
                        value={formData.display_order}
                        onChange={(e) => handleChange('display_order', parseInt(e.target.value) || 0)}
                        placeholder="0"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Lower numbers appear first
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 pt-6">
                      <input
                        type="checkbox"
                        id="is_active"
                        checked={formData.is_active}
                        onChange={(e) => handleChange('is_active', e.target.checked)}
                        className="rounded"
                      />
                      <label htmlFor="is_active" className="text-sm font-medium">
                        Active (show on checkout)
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingCharity ? 'Update' : 'Create'} Charity
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading charities...</p>
            </div>
          ) : charities.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No charity partnerships yet</p>
              <p className="text-sm text-gray-500">Add your first charity to start collecting donations</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Charity</TableHead>
                    <TableHead>Store</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {charities.map((charity) => (
                    <TableRow key={charity.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{charity.name}</div>
                          {charity.charity_number && (
                            <div className="text-sm text-gray-500">
                              Charity No: {charity.charity_number}
                            </div>
                          )}
                          {charity.website_url && (
                            <a
                              href={charity.website_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                            >
                              <Globe className="h-3 w-3" />
                              Website
                            </a>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{charity.store_name}</TableCell>
                      <TableCell>
                        <span className="font-medium">{charity.percentage}%</span>
                        <div className="text-xs text-gray-500">of subtotal</div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                            charity.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {charity.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell>{charity.display_order}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleActive(charity.id, charity.is_active)}
                          >
                            {charity.is_active ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEdit(charity)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(charity.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}