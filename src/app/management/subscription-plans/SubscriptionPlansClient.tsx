'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2 } from 'lucide-react';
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
  DialogDescription,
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { getStorePackSizes } from '@/lib/subscription-utils';

interface SubscriptionPlan {
  id: string;
  store_id: string;
  product_id: string;
  name: string;
  description?: string;
  pack_size: number;
  interval_days: number;
  price: number;
  stripe_price_id?: string;
  is_active: boolean;
  product_name?: string;
  product_slug?: string;
  store_name?: string;
  store_slug?: string;
}

interface SubscriptionPlansClientProps {
  initialPlans: SubscriptionPlan[];
  stores: { id: string; name: string; slug: string }[];
  products: { 
    id: string; 
    name: string; 
    slug: string; 
    store_id: string; 
    price: number;
    variants: Array<{ id: string; price: number; pack_size: number | null }>;
  }[];
}

export default function SubscriptionPlansClient({ 
  initialPlans, 
  stores, 
  products 
}: SubscriptionPlansClientProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>(initialPlans);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState(products);

  const [formData, setFormData] = useState({
    store_id: '',
    product_id: '',
    name: '',
    description: '',
    pack_size: 0,
    interval_days: 15 as 15 | 30,
    price: '',
    stripe_price_id: '',
  });

  // Get available pack sizes for the selected store (memoized to prevent recreation)
  const selectedStore = useMemo(
    () => stores.find(s => s.id === formData.store_id),
    [stores, formData.store_id]
  );
  
  const availablePackSizes = useMemo(
    () => selectedStore ? getStorePackSizes(selectedStore.slug) : [],
    [selectedStore]
  );

  // Reset pack_size when store changes
  useEffect(() => {
    if (formData.store_id && availablePackSizes.length > 0) {
      // Only update if current pack_size is not in the available sizes
      setFormData(prev => {
        if (!availablePackSizes.includes(prev.pack_size)) {
          return { ...prev, pack_size: availablePackSizes[0] };
        }
        return prev;
      });
    } else if (!formData.store_id) {
      setFormData(prev => {
        if (prev.pack_size !== 0) {
          return { ...prev, pack_size: 0 };
        }
        return prev;
      });
    }
  }, [formData.store_id, availablePackSizes]);

  // Filter products when store changes
  useEffect(() => {
    if (formData.store_id) {
      const filtered = products.filter(p => p.store_id === formData.store_id);
      setFilteredProducts(filtered);
      // Clear product_id if it's no longer valid for the selected store
      if (formData.product_id && !filtered.find(p => p.id === formData.product_id)) {
        setFormData(prev => ({ ...prev, product_id: '' }));
      }
    } else {
      setFilteredProducts(products);
    }
  }, [formData.store_id, formData.product_id, products]);

  const handleOpenDialog = (plan?: SubscriptionPlan) => {
    if (plan) {
      setEditingPlan(plan);
      setFormData({
        store_id: plan.store_id,
        product_id: plan.product_id,
        name: plan.name,
        description: plan.description || '',
        pack_size: plan.pack_size,
        interval_days: plan.interval_days as 15 | 30,
        price: plan.price.toString(),
        stripe_price_id: plan.stripe_price_id || '',
      });
    } else {
      setEditingPlan(null);
      setFormData({
        store_id: '',
        product_id: '',
        name: '',
        description: '',
        pack_size: 0,
        interval_days: 15,
        price: '',
        stripe_price_id: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingPlan
        ? `/api/management/subscription-plans/${editingPlan.id}`
        : '/api/management/subscription-plans';

      const method = editingPlan ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save subscription plan');
      }

      const savedPlan = await response.json();
      
      if (editingPlan) {
        setPlans(plans.map(p => p.id === savedPlan.id ? savedPlan : p));
      } else {
        setPlans([...plans, savedPlan]);
      }

      setIsDialogOpen(false);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this subscription plan?')) {
      return;
    }

    try {
      const response = await fetch(`/api/management/subscription-plans/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete subscription plan');
      }

      setPlans(plans.filter(p => p.id !== id));
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  // Auto-generate name when product, pack size, or interval changes
  useEffect(() => {
    if (formData.product_id && formData.pack_size > 0 && formData.interval_days) {
      const product = products.find(p => p.id === formData.product_id);
      if (product) {
        const name = `${formData.pack_size}-Pack ${product.name} - Every ${formData.interval_days} Days`;
        
        // Find the variant price for this pack size
        const variant = product.variants?.find(v => v.pack_size === formData.pack_size);
        const basePrice = variant ? parseFloat(variant.price.toString()) : parseFloat(product.price.toString());
        
        // Auto-calculate price: variant price × 0.85 (15% discount)
        const calculatedPrice = (basePrice * 0.85).toFixed(2);
        setFormData(prev => ({ ...prev, name, price: calculatedPrice }));
      }
    }
  }, [formData.product_id, formData.pack_size, formData.interval_days, products]);


  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-600">
            {plans.length} subscription plan{plans.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingPlan ? 'Edit Subscription Plan' : 'Add New Subscription Plan'}</DialogTitle>
              <DialogDescription>
                {editingPlan ? 'Update subscription plan details' : 'Create a new subscription plan'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="store_id">Store *</Label>
                  <Select
                    value={formData.store_id}
                    onValueChange={(value) => setFormData({ ...formData, store_id: value, product_id: '' })}
                    required
                    disabled={!!editingPlan}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select store" />
                    </SelectTrigger>
                    <SelectContent>
                      {stores.map((store) => (
                        <SelectItem key={store.id} value={store.id}>
                          {store.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product_id">Product *</Label>
                  <Select
                    key={`product-select-${formData.store_id}`}
                    value={formData.product_id}
                    onValueChange={(value) => setFormData({ ...formData, product_id: value })}
                    required
                    disabled={!formData.store_id || !!editingPlan}
                  >
                    <SelectTrigger>
                      <SelectValue 
                        placeholder={
                          !formData.store_id 
                            ? "Select store first" 
                            : filteredProducts.length === 0 
                              ? "No products available" 
                              : "Select product"
                        } 
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {filteredProducts.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No subscription-eligible products found for this store
                        </div>
                      ) : (
                        filteredProducts.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {formData.store_id && filteredProducts.length === 0 && (
                    <p className="text-sm text-amber-600 mt-1">
                      No subscription-eligible products found for this store. 
                      Make sure products have <code className="text-xs bg-gray-100 px-1 py-0.5 rounded">is_subscription_eligible = true</code>
                    </p>
                  )}
                  {formData.store_id && filteredProducts.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} available
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pack_size">Pack Size *</Label>
                  <Select
                    value={formData.pack_size > 0 ? formData.pack_size.toString() : ''}
                    onValueChange={(value) => setFormData({ ...formData, pack_size: parseInt(value) })}
                    required
                    disabled={!!editingPlan || !formData.store_id || availablePackSizes.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue 
                        placeholder={
                          !formData.store_id 
                            ? "Select store first" 
                            : availablePackSizes.length === 0 
                              ? "No pack sizes available" 
                              : "Select pack size"
                        } 
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {availablePackSizes.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          Select a store first
                        </div>
                      ) : (
                        availablePackSizes.map((size) => (
                          <SelectItem key={size} value={size.toString()}>
                            {size}-Pack
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {formData.store_id && availablePackSizes.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Available sizes for {selectedStore?.name}: {availablePackSizes.map(s => `${s}-pack`).join(', ')}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="interval_days">Delivery Interval *</Label>
                  <Select
                    value={formData.interval_days.toString()}
                    onValueChange={(value) => setFormData({ ...formData, interval_days: parseInt(value) as 15 | 30 })}
                    required
                    disabled={!!editingPlan}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">Every 15 Days</SelectItem>
                      <SelectItem value="30">Every 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Plan Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="6-Pack Strawberry - Every 15 Days"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional description"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (£) - Auto-calculated (15% off)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    placeholder="Auto-calculated"
                    className="bg-gray-50"
                  />
                  {formData.product_id && formData.pack_size > 0 && (() => {
                    const product = products.find(p => p.id === formData.product_id);
                    const variant = product?.variants?.find(v => v.pack_size === formData.pack_size);
                    const basePrice = variant ? parseFloat(variant.price.toString()) : parseFloat(product?.price?.toString() || '0');
                    return (
                      <p className="text-xs text-green-600 mt-1">
                        ✓ {formData.pack_size}-pack price £{basePrice.toFixed(2)} × 0.85 = £{(basePrice * 0.85).toFixed(2)}
                      </p>
                    );
                  })()}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stripe_price_id">Stripe Price ID</Label>
                  <Input
                    id="stripe_price_id"
                    value={formData.stripe_price_id}
                    onChange={(e) => setFormData({ ...formData, stripe_price_id: e.target.value })}
                    placeholder="Auto-created on save"
                    className="bg-gray-50"
                    disabled
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Stripe Price will be created automatically when you save
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : editingPlan ? 'Update Plan' : 'Create Plan'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Store</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Pack Size</TableHead>
              <TableHead>Interval</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-gray-500 py-8">
                  No subscription plans found. Create one to get started.
                </TableCell>
              </TableRow>
            ) : (
              plans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>{plan.store_name}</TableCell>
                  <TableCell>{plan.product_name}</TableCell>
                  <TableCell className="font-medium">{plan.name}</TableCell>
                  <TableCell>{plan.pack_size}-Pack</TableCell>
                  <TableCell>Every {plan.interval_days} days</TableCell>
                  <TableCell>£{parseFloat(plan.price.toString()).toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDialog(plan)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(plan.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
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


