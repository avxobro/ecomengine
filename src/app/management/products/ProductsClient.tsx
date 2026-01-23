'use client';

import { useState, useEffect } from 'react';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, Image, CheckCircle } from 'lucide-react';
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
import TiptapEditor from '@/components/ui/tiptap-editor';

interface ProductWithRelations extends Product {
  store_name?: string;
  brand_name?: string;
  category_name?: string;
}

interface ProductsClientProps {
  initialProducts: ProductWithRelations[];
  stores: { id: string; name: string }[];
  brands: { id: string; name: string }[];
}

export default function ProductsClient({ initialProducts, stores, brands }: ProductsClientProps) {
  const [products, setProducts] = useState<ProductWithRelations[]>(initialProducts);
  const [filteredProducts, setFilteredProducts] = useState<ProductWithRelations[]>(initialProducts);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>('all');
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductWithRelations | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    store_id: '',
    brand_id: '',
    category_id: '',
    name: '',
    slug: '',
    description: '',
    price: '',
    compare_at_price: '',
    is_subscription_eligible: false,
    is_wholesale: false,
  });

  // Filter products by store
  useEffect(() => {
    if (selectedStoreFilter === 'all') {
      setFilteredProducts(products);
    } else {
      setFilteredProducts(products.filter(p => p.store_id === selectedStoreFilter));
    }
  }, [selectedStoreFilter, products]);

  // Fetch categories when store is selected
  useEffect(() => {
    if (formData.store_id) {
      fetchCategories(formData.store_id);
    } else {
      setCategories([]);
      setFormData(prev => ({ ...prev, category_id: '' }));
    }
  }, [formData.store_id]);

  const fetchCategories = async (storeId: string) => {
    try {
      const response = await fetch(`/api/management/categories?store_id=${storeId}`);
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      store_id: '',
      brand_id: '',
      category_id: '',
      name: '',
      slug: '',
      description: '',
      price: '',
      compare_at_price: '',
      is_subscription_eligible: false,
      is_wholesale: false,
    });
    setEditingProduct(null);
    setCategories([]);
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = (product: ProductWithRelations) => {
    setEditingProduct(product);
    setFormData({
      store_id: product.store_id,
      brand_id: product.brand_id || '',
      category_id: product.category_id || '',
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      price: product.price.toString(),
      compare_at_price: product.compare_at_price?.toString() || '',
      is_subscription_eligible: product.is_subscription_eligible || false,
      is_wholesale: (product as any).is_wholesale || false,
    });
    if (product.store_id) {
      fetchCategories(product.store_id);
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingProduct
        ? `/api/management/products/${editingProduct.id}`
        : '/api/management/products';
      
      const method = editingProduct ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        brand_id: formData.brand_id || null,
        category_id: formData.category_id || null,
        price: parseFloat(formData.price),
        is_subscription_eligible: formData.is_subscription_eligible || false,
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to save product');
      }

      // Refresh the page to get updated data with relationships
      window.location.reload();
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      const response = await fetch(`/api/management/products/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete product');
      }

      const updatedProducts = products.filter(p => p.id !== id);
      setProducts(updatedProducts);
      
      // Update filtered products if needed
      if (selectedStoreFilter === 'all') {
        setFilteredProducts(updatedProducts);
      } else {
        setFilteredProducts(updatedProducts.filter(p => p.store_id === selectedStoreFilter));
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        {/* Store Filter */}
        <div className="flex items-center gap-2">
          <Label htmlFor="store-filter" className="text-sm font-medium">
            Filter by Store:
          </Label>
          <Select
            value={selectedStoreFilter}
            onValueChange={setSelectedStoreFilter}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Stores" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stores</SelectItem>
              {stores.map((store) => (
                <SelectItem key={store.id} value={store.id}>
                  {store.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
              <DialogDescription>
                {editingProduct ? 'Update product information' : 'Create a new product'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="store_id">Store *</Label>
                  <Select
                    value={formData.store_id}
                    onValueChange={(value) => setFormData({ ...formData, store_id: value })}
                    required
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
                  <Label htmlFor="brand_id">Brand</Label>
                  <div className="flex gap-2">
                    <Select
                      value={formData.brand_id || undefined}
                      onValueChange={(value) => setFormData({ ...formData, brand_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map((brand) => (
                          <SelectItem key={brand.id} value={brand.id}>
                            {brand.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.brand_id && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setFormData({ ...formData, brand_id: '' })}
                      >
                        Clear
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category_id">Category</Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.category_id || undefined}
                    onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                    disabled={!formData.store_id}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={formData.store_id ? "Select category (optional)" : "Select store first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.category_id && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setFormData({ ...formData, category_id: '' })}
                    >
                      Clear
                    </Button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ 
                      ...formData, 
                      name: e.target.value,
                      slug: editingProduct ? formData.slug : generateSlug(e.target.value)
                    });
                  }}
                  required
                  placeholder="Product name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug (URL identifier) *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                  placeholder="product-slug"
                  pattern="[a-z0-9-]+"
                  title="Only lowercase letters, numbers, and hyphens"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Base Price (£) *</Label>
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
                  <p className="text-xs text-gray-500">Default price (variants can override)</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="compare_at_price">
                    Compare At Price (£)
                    <span className="text-xs text-gray-500 ml-1">(Optional)</span>
                  </Label>
                  <Input
                    id="compare_at_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.compare_at_price}
                    onChange={(e) => setFormData({ ...formData, compare_at_price: e.target.value })}
                    placeholder="29.99"
                  />
                  <p className="text-xs text-gray-500">Original price for discounts</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_subscription_eligible"
                    checked={formData.is_subscription_eligible}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, is_subscription_eligible: checked === true })
                    }
                  />
                  <Label 
                    htmlFor="is_subscription_eligible"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Subscription Eligible
                  </Label>
                </div>
                <p className="text-xs text-gray-500 ml-6">
                  Enable this product to be available for subscription plans (6-pack, 12-pack, etc.)
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_wholesale"
                    checked={formData.is_wholesale}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, is_wholesale: checked === true })
                    }
                  />
                  <Label 
                    htmlFor="is_wholesale"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    Wholesale Product
                  </Label>
                </div>
                <p className="text-xs text-gray-500 ml-6">
                  Make this product available in the wholesale portal for wholesale customers
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-900">
                  💡 <strong>Tip:</strong> After creating the product, click the image icon to add variants (e.g., 4-pack, 12-pack) with different prices and inventory.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <TiptapEditor
                  content={formData.description}
                  onChange={(content) => setFormData({ ...formData, description: content })}
                  placeholder="Product description with rich text formatting"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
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
              <TableHead>Product Name</TableHead>
              <TableHead>Store</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Subscription Eligible</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                  {selectedStoreFilter === 'all' 
                    ? 'No products yet. Create your first product to get started.'
                    : 'No products found for the selected store.'
                  }
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>
                    <span className="text-sm">{product.store_name}</span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {product.brand_name || '-'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {product.category_name || '-'}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold">
                    £{parseFloat(product.price.toString()).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center">
                    {product.is_subscription_eligible ? (
                      <CheckCircle className="h-5 w-5 text-green-600 mx-auto" />
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {new Date(product.created_at).toLocaleDateString('en-GB')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/management/products/${product.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          title="Manage Images"
                        >
                          <Image className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(product)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(product.id)}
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

