'use client';

import { useState, useEffect } from 'react';
import { Inventory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Pencil, AlertTriangle, Plus } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';

interface InventoryWithDetails extends Inventory {
  product_name: string;
  product_slug: string;
  store_name: string;
  store_id: string;
  price: number;
  variant_sku?: string;
  variant_options?: string;
}

interface InventoryClientProps {
  initialInventory: InventoryWithDetails[];
}

export default function InventoryClient({ initialInventory }: InventoryClientProps) {
  const [inventory, setInventory] = useState<InventoryWithDetails[]>(initialInventory);
  const [filteredInventory, setFilteredInventory] = useState<InventoryWithDetails[]>(initialInventory);
  const [productsWithoutInventory, setProductsWithoutInventory] = useState<any[]>([]);
  const [allVariants, setAllVariants] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryWithDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [quantity, setQuantity] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');

  useEffect(() => {
    fetchProductsWithoutInventory();
    fetchAllVariants();
  }, []);

  const fetchProductsWithoutInventory = async () => {
    try {
      const response = await fetch('/api/management/inventory/missing');
      if (response.ok) {
        const products = await response.json();
        setProductsWithoutInventory(products);
      }
    } catch (error) {
      console.error('Failed to fetch products without inventory:', error);
    }
  };

  const fetchAllVariants = async () => {
    try {
      const response = await fetch('/api/management/inventory/variants');
      if (response.ok) {
        const variants = await response.json();
        setAllVariants(variants);
      }
    } catch (error) {
      console.error('Failed to fetch all variants:', error);
    }
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    
    if (!value) {
      setFilteredInventory(inventory);
      return;
    }

    const query = value.toLowerCase();
    const filtered = inventory.filter(i => 
      i.product_name.toLowerCase().includes(query) ||
      i.store_name.toLowerCase().includes(query)
    );
    
    setFilteredInventory(filtered);
  };

  const openEditDialog = (item: InventoryWithDetails) => {
    setEditingItem(item);
    setQuantity(item.quantity.toString());
    setIsDialogOpen(true);
  };

  const openAddDialog = () => {
    setSelectedVariant('');
    setQuantity('0');
    setIsAddDialogOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setLoading(true);

    try {
      const response = await fetch(`/api/management/inventory/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: parseInt(quantity) }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update inventory');
      }

      const updated = await response.json();
      
      setInventory(inventory.map(i => i.id === updated.id ? { ...i, ...updated } : i));
      setFilteredInventory(filteredInventory.map(i => i.id === updated.id ? { ...i, ...updated } : i));
      setIsDialogOpen(false);
      setEditingItem(null);
      setQuantity('');
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/management/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          product_variant_id: selectedVariant,
          quantity: parseInt(quantity) 
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add inventory');
      }

      const newInventory = await response.json();
      
      // Refresh data
      window.location.reload();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      if (errorMessage.includes('already exists')) {
        alert('Inventory already exists for this variant. Please use the edit button on an existing inventory record to update it.');
      } else {
        alert(errorMessage);
      }
      setLoading(false);
    }
  };

  const lowStockItems = inventory.filter(i => (i.quantity - i.reserved) < 10).length;
  const outOfStockItems = inventory.filter(i => (i.quantity - i.reserved) <= 0).length;
  const totalValue = inventory.reduce((sum, i) => 
    sum + (parseFloat(i.price.toString()) * i.quantity), 0
  );

  return (
    <div>
      {/* Add Inventory Button - Always Visible */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {productsWithoutInventory.length > 0 && (
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="font-medium text-orange-900">
                {productsWithoutInventory.length} product(s) without inventory
              </p>
            </div>
          )}
        </div>
        <Button onClick={openAddDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Inventory
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Total Products</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{filteredInventory.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Low Stock</h3>
          <p className="text-3xl font-bold text-orange-600 mt-2">{lowStockItems}</p>
          <p className="text-sm text-gray-500 mt-1">Less than 10 units</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Out of Stock</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">{outOfStockItems}</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-600">Inventory Value</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">£{totalValue.toFixed(2)}</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow mb-4">
        <Input
          placeholder="Search by product name or store..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-lg shadow">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Reserved</TableHead>
              <TableHead>Available</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredInventory.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  {searchQuery ? 'No inventory found matching your search' : 'No inventory records yet'}
                </TableCell>
              </TableRow>
            ) : (
              filteredInventory.map((item) => {
                const available = item.quantity - item.reserved;
                const isLowStock = available < 10 && available > 0;
                const isOutOfStock = available <= 0;

                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium">{item.product_name}</div>
                      {item.variant_sku && (
                        <div className="text-xs text-gray-500 mt-1">
                          SKU: {item.variant_sku}
                          {item.variant_options && ` • ${item.variant_options}`}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">{item.store_name}</TableCell>
                    <TableCell className="font-semibold">{item.quantity}</TableCell>
                    <TableCell className="text-gray-600">{item.reserved}</TableCell>
                    <TableCell className={`font-semibold ${
                      isOutOfStock ? 'text-red-600' : isLowStock ? 'text-orange-600' : 'text-green-600'
                    }`}>
                      {available}
                    </TableCell>
                    <TableCell>
                      {isOutOfStock ? (
                        <Badge variant="destructive">Out of Stock</Badge>
                      ) : isLowStock ? (
                        <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Low Stock
                        </Badge>
                      ) : (
                        <Badge variant="default">In Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {new Date(item.updated_at).toLocaleDateString('en-GB')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Inventory Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Inventory</DialogTitle>
            <DialogDescription>
              Create an inventory record for a product variant. Variants with existing inventory are marked.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="product">Product Variant *</Label>
              <Select
                value={selectedVariant}
                onValueChange={setSelectedVariant}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select product variant" />
                </SelectTrigger>
                <SelectContent>
                  {allVariants.length === 0 ? (
                    <SelectItem value="" disabled>Loading variants...</SelectItem>
                  ) : (
                    allVariants.map((variant) => (
                      <SelectItem 
                        key={variant.variant_id} 
                        value={variant.variant_id}
                        disabled={variant.has_inventory}
                      >
                        <div className="flex items-center gap-2">
                          <span>
                            {variant.product_name}
                            {variant.variant_options ? ` - ${variant.variant_options}` : ''}
                            {variant.variant_sku ? ` (SKU: ${variant.variant_sku})` : ''}
                            {` [${variant.store_name}]`}
                          </span>
                          {variant.has_inventory && (
                            <Badge variant="secondary" className="ml-2 text-xs">
                              Has Inventory
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {allVariants.length > 0 && (
                <p className="text-xs text-gray-500">
                  {allVariants.filter(v => !v.has_inventory).length} variant(s) available to add inventory
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="add-quantity">Initial Quantity *</Label>
              <Input
                id="add-quantity"
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                placeholder="0"
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading || !selectedVariant}>
                {loading ? 'Adding...' : 'Add Inventory'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  setSelectedVariant('');
                  setQuantity('0');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Inventory</DialogTitle>
            <DialogDescription>
              Adjust stock level for {editingItem?.product_name}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                placeholder="0"
              />
              <p className="text-sm text-gray-500">
                Current: {editingItem?.quantity} | Reserved: {editingItem?.reserved} | Available: {editingItem ? editingItem.quantity - editingItem.reserved : 0}
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Update Inventory'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setEditingItem(null);
                  setQuantity('');
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

