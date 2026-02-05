'use client';

import { useState, useMemo } from 'react';
import { Product } from '@/lib/types';
import BubbloProductGrid from './ProductGrid';
import { Button } from '@/components/ui/button';
import { X, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ProductWithVariants extends Product {
  brand_name?: string;
  image_url?: string;
  images: string[];
  pack_sizes?: string[];
}

interface CategoryFiltersProps {
  products: ProductWithVariants[];
  brands: { id: string; name: string }[];
  storeSlug: string;
  basePath?: string;
}

export default function CategoryFilters({ products, brands, storeSlug, basePath }: CategoryFiltersProps) {
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedFlavour, setSelectedFlavour] = useState<string>('all');
  const [selectedPackSize, setSelectedPackSize] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  // Extract unique flavours (product names) and pack sizes
  const availableFlavours = useMemo(() => {
    return Array.from(new Set(products.map(p => p.name))).sort();
  }, [products]);

  const availablePackSizes = useMemo(() => {
    const allPackSizes = new Set<string>();
    products.forEach(product => {
      if (product.pack_sizes && Array.isArray(product.pack_sizes)) {
        product.pack_sizes.forEach((size: string) => {
          if (size) allPackSizes.add(size);
        });
      }
    });
    return Array.from(allPackSizes).sort((a, b) => {
      // Sort pack sizes numerically (extract numbers)
      const numA = parseInt(a.replace(/\D/g, '')) || 0;
      const numB = parseInt(b.replace(/\D/g, '')) || 0;
      return numA - numB;
    });
  }, [products]);

  // Filter products based on selected filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Brand filter
      if (selectedBrand !== 'all' && product.brand_id !== selectedBrand) {
        return false;
      }

      // Flavour filter (product name)
      if (selectedFlavour !== 'all' && product.name !== selectedFlavour) {
        return false;
      }

      // Pack size filter (check if product has variants with this pack size)
      if (selectedPackSize !== 'all') {
        const hasPackSize = product.pack_sizes &&
          Array.isArray(product.pack_sizes) &&
          product.pack_sizes.some((size: string) =>
            size.toLowerCase().includes(selectedPackSize.toLowerCase())
          );
        if (!hasPackSize) {
          return false;
        }
      }

      return true;
    });
  }, [products, selectedBrand, selectedFlavour, selectedPackSize]);

  const activeFiltersCount = [
    selectedBrand !== 'all',
    selectedFlavour !== 'all',
    selectedPackSize !== 'all',
  ].filter(Boolean).length;

  const clearFilters = () => {
    setSelectedBrand('all');
    setSelectedFlavour('all');
    setSelectedPackSize('all');
  };

  return (
    <div>
      {/* Filters Header */}
      {/* <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="bg-white text-[#0F140A] border-2 border-[#0F140A] hover:bg-[#FFFFFF] font-black uppercase"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {activeFiltersCount > 0 && (
              <span className="ml-2 bg-[#FF4A5D] text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-black">
                {activeFiltersCount}
              </span>
            )}
          </Button>

          {activeFiltersCount > 0 && (
            <Button
              variant="ghost"
              onClick={clearFilters}
              className="text-white hover:bg-white/20 font-medium"
            >
              <X className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}

          <p className="text-white font-medium">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
          </p>
        </div>
      </div> */}

      {/* Filters Panel */}
      {showFilters && (
        <div className="mb-8 bg-white rounded-2xl p-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Brand Filter */}
            {brands.length > 0 && (
              <div>
                <label className="block text-sm font-black text-[#0F140A] mb-2 uppercase">
                  Brand
                </label>
                <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                  <SelectTrigger className="bg-white border-2 border-[#0F140A] text-[#0F140A] font-medium">
                    <SelectValue placeholder="All Brands" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Brands</SelectItem>
                    {brands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Flavour Filter */}
            {availableFlavours.length > 0 && (
              <div>
                <label className="block text-sm font-black text-[#0F140A] mb-2 uppercase">
                  Flavour
                </label>
                <Select value={selectedFlavour} onValueChange={setSelectedFlavour}>
                  <SelectTrigger className="bg-white border-2 border-[#0F140A] text-[#0F140A] font-medium">
                    <SelectValue placeholder="All Flavours" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Flavours</SelectItem>
                    {availableFlavours.map((flavour) => (
                      <SelectItem key={flavour} value={flavour}>
                        {flavour}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Pack Size Filter */}
            {availablePackSizes.length > 0 && (
              <div>
                <label className="block text-sm font-black text-[#0F140A] mb-2 uppercase">
                  Pack Size
                </label>
                <Select value={selectedPackSize} onValueChange={setSelectedPackSize}>
                  <SelectTrigger className="bg-white border-2 border-[#0F140A] text-[#0F140A] font-medium">
                    <SelectValue placeholder="All Pack Sizes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Pack Sizes</SelectItem>
                    {availablePackSizes.map((size) => (
                      <SelectItem key={size} value={size}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Grid */}
      <BubbloProductGrid
        products={filteredProducts}
        storeSlug={storeSlug}
        basePath={basePath}
      />

      {filteredProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-white text-xl font-medium mb-4">No products found matching your filters</p>
          <Button
            onClick={clearFilters}
            variant="outline"
            className="bg-white text-[#0F140A] border-2 border-white hover:bg-[#FFFFFF] font-black uppercase"
          >
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}


