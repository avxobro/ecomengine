'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';

interface VariantOption {
  id: string;
  name: string;
  display_name: string;
  values: Array<{
    id: string;
    value: string;
    display_value: string;
  }>;
}

interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  price: number;
  compare_at_price?: number;
  is_default: boolean;
  is_active: boolean;
  quantity?: number;
  reserved?: number;
  options: Array<{
    option_name: string;
    value: string;
    option_id: string;
    value_id: string;
  }>;
}

interface ProductVariantsClientProps {
  productId: string;
  initialVariants: ProductVariant[];
  variantOptions: VariantOption[];
}

export default function ProductVariantsClient({
  productId,
  initialVariants,
  variantOptions,
}: ProductVariantsClientProps) {
  const [variants, setVariants] = useState<ProductVariant[]>(initialVariants);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    sku: '',
    price: '',
    compare_at_price: '',
    is_default: false,
    is_active: true,
    quantity: '0',
    selectedOptions: {} as Record<string, string>,
  });

  const resetForm = () => {
    setFormData({
      sku: '',
      price: '',
      compare_at_price: '',
      is_default: false,
      is_active: true,
      quantity: '0',
      selectedOptions: {},
    });
    setEditingVariant(null);
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (variant: ProductVariant) => {
    setEditingVariant(variant);
    const selectedOptions: Record<string, string> = {};
    variant.options.forEach(opt => {
      selectedOptions[opt.option_id] = opt.value_id;
    });
    
    setFormData({
      sku: variant.sku,
      price: variant.price.toString(),
      compare_at_price: variant.compare_at_price?.toString() || '',
      is_default: variant.is_default,
      is_active: variant.is_active,
      quantity: variant.quantity?.toString() || '0',
      selectedOptions,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingVariant
        ? `/api/management/products/${productId}/variants/${editingVariant.id}`
        : `/api/management/products/${productId}/variants`;
      
      const method = editingVariant ? 'PUT' : 'POST';

      const payload = {
        sku: formData.sku,
        price: parseFloat(formData.price),
        compare_at_price: formData.compare_at_price ? parseFloat(formData.compare_at_price) : null,
        is_default: formData.is_default,
        is_active: formData.is_active,
        quantity: parseInt(formData.quantity),
        option_value_ids: Object.values(formData.selectedOptions).filter(Boolean),
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save variant');
      }

      window.location.reload();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  const handleDelete = async (variantId: string) => {
    if (!confirm('Are you sure you want to delete this variant? This will also delete its inventory records.')) {
      return;
    }

    try {
      const response = await fetch(`/api/management/products/${productId}/variants/${variantId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete variant');
      }

      setVariants(variants.filter(v => v.id !== variantId));
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const updateInventory = async (variantId: string, quantity: number) => {
    try {
      const response = await fetch(`/api/management/products/${productId}/variants/${variantId}/inventory`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update inventory');
      }

      setVariants(variants.map(v => 
        v.id === variantId ? { ...v, quantity } : v
      ));
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Product Variants</h2>
          <p className="text-sm text-gray-600 mt-1">
            Manage different variations of this product (e.g., 4-pack, 12-pack)
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Variant
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingVariant ? 'Edit Variant' : 'Add New Variant'}</DialogTitle>
              <DialogDescription>
                {editingVariant ? 'Update variant details' : 'Create a new product variant'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  required
                  placeholder="PROD-4PACK"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (£) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    placeholder="19.99"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="compare_at_price">Compare At Price (£)</Label>
                  <Input
                    id="compare_at_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.compare_at_price}
                    onChange={(e) => setFormData({ ...formData, compare_at_price: e.target.value })}
                    placeholder="29.99"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Initial Stock Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="0"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                  placeholder="100"
                />
              </div>

              {/* Variant Options - Currently disabled, only pack size is needed for now
                  To re-enable: Uncomment this section and comment out the pack size filter below
                  NOTE: This will show all variant options (Colour, Flavour, Size, Pack Size, etc.) */}
              {/* <div className="space-y-3">
                <Label>Variant Options</Label>
                {variantOptions.map((option) => (
                  <div key={option.id} className="space-y-2">
                    <Label className="text-sm font-normal">{option.display_name}</Label>
                    <Select
                      value={formData.selectedOptions[option.id] || ''}
                      onValueChange={(value) => setFormData({
                        ...formData,
                        selectedOptions: {
                          ...formData.selectedOptions,
                          [option.id]: value,
                        },
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={`Select ${option.display_name.toLowerCase()}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {option.values.map((val) => (
                          <SelectItem key={val.id} value={val.id}>
                            {val.display_value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div> */}

              {/* Pack Size Only - Filter to show only pack size variant options
                  NOTE: This filters out Colour, Flavour, and generic "Size" options
                  Only shows options with "pack" in the name (e.g., "Pack Size") */}
              <div className="space-y-3">
                <Label>Pack Size</Label>
                {variantOptions
                  .filter((option) => 
                    option.display_name.toLowerCase().includes('pack')
                  )
                  .map((option) => (
                    <div key={option.id} className="space-y-2">
                      <Label className="text-sm font-normal">{option.display_name}</Label>
                      <Select
                        value={formData.selectedOptions[option.id] || ''}
                        onValueChange={(value) => setFormData({
                          ...formData,
                          selectedOptions: {
                            ...formData.selectedOptions,
                            [option.id]: value,
                          },
                        })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={`Select ${option.display_name.toLowerCase()}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {option.values.map((val) => (
                            <SelectItem key={val.id} value={val.id}>
                              {val.display_value}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_default"
                  checked={formData.is_default}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_default: checked as boolean })}
                />
                <Label htmlFor="is_default" className="font-normal cursor-pointer">
                  Set as default variant
                </Label>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked as boolean })}
                />
                <Label htmlFor="is_active" className="font-normal cursor-pointer">
                  Active (available for purchase)
                </Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : editingVariant ? 'Update Variant' : 'Create Variant'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    resetForm();
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Options</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {variants.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                  <Package className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>No variants yet. Add your first variant to get started.</p>
                  <p className="text-xs mt-1">Example: Create variants for 4-pack and 12-pack sizes</p>
                </TableCell>
              </TableRow>
            ) : (
              variants.map((variant) => (
                <TableRow key={variant.id}>
                  <TableCell className="font-mono text-sm">
                    {variant.sku}
                    {variant.is_default && (
                      <Badge variant="secondary" className="ml-2">Default</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {variant.options.map((opt, idx) => (
                        <Badge key={idx} variant="outline">
                          {opt.option_name}: {opt.value}
                        </Badge>
                      ))}
                      {variant.options.length === 0 && (
                        <span className="text-sm text-gray-500">No options</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-semibold">
                    £{parseFloat(variant.price.toString()).toFixed(2)}
                    {variant.compare_at_price && (
                      <span className="text-xs text-gray-500 line-through ml-2">
                        £{parseFloat(variant.compare_at_price.toString()).toFixed(2)}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="0"
                        value={variant.quantity || 0}
                        onChange={(e) => {
                          const newQty = parseInt(e.target.value) || 0;
                          setVariants(variants.map(v => 
                            v.id === variant.id ? { ...v, quantity: newQty } : v
                          ));
                        }}
                        onBlur={(e) => {
                          const newQty = parseInt(e.target.value) || 0;
                          updateInventory(variant.id, newQty);
                        }}
                        className="w-20"
                      />
                      {variant.reserved ? (
                        <span className="text-xs text-gray-500">
                          ({variant.reserved} reserved)
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={variant.is_active ? 'default' : 'secondary'}>
                      {variant.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(variant)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(variant.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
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
