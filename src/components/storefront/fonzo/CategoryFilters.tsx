'use client';

import { useState, useMemo } from 'react';
import { Product } from '@/lib/types';
import FonzoProductGrid from './ProductGrid';
import { Button } from '@/components/ui/button';
import { X, Filter, ChevronDown, ListFilter, Sparkles } from 'lucide-react';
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
      const numA = parseInt(a.replace(/\D/g, '')) || 0;
      const numB = parseInt(b.replace(/\D/g, '')) || 0;
      return numA - numB;
    });
  }, [products]);

  // Filter products based on selected filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      if (selectedBrand !== 'all' && product.brand_id !== selectedBrand) return false;
      if (selectedFlavour !== 'all' && product.name !== selectedFlavour) return false;
      if (selectedPackSize !== 'all') {
        const hasPackSize = product.pack_sizes &&
          Array.isArray(product.pack_sizes) &&
          product.pack_sizes.some((size: string) =>
            size.toLowerCase().includes(selectedPackSize.toLowerCase())
          );
        if (!hasPackSize) return false;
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
    <div className="space-y-12">
      {/* Dynamic Filters Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-12 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-4 px-10 py-5 rounded-full font-black text-xs uppercase tracking-[0.2em] transition-all border ${showFilters ? 'bg-[#0066CC] text-white border-[#0066CC]' : 'bg-[#F0F2F5] text-gray-600 border-gray-200 hover:border-[#0066CC]'
              }`}
          >
            <ListFilter className="h-4 w-4" />
            Filter Collection
            {activeFiltersCount > 0 && (
              <span className="bg-[#FFD000] text-[#1a1a2e] w-6 h-6 rounded-full flex items-center justify-center text-[10px] shadow-lg animate-pulse">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-gray-400 hover:text-[#0066CC] font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-colors"
            >
              <X className="h-3 w-3" />
              Clear All
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-black uppercase tracking-[0.3em] text-gray-300">
          <Sparkles className="h-4 w-4 text-[#0066CC]" />
          Showing {filteredProducts.length} Results
        </div>
      </div>

      {/* Expanded Filters Panel */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 bg-white p-12 rounded-[48px] border border-gray-200 shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
          {/* Flavour Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] ml-2">Select Flavour</label>
            <Select value={selectedFlavour} onValueChange={setSelectedFlavour}>
              <SelectTrigger className="h-16 bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] hover:border-[#0066CC]/50 transition-all rounded-3xl px-6 font-black uppercase tracking-tighter">
                <SelectValue placeholder="All Flavours" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 text-[#1a1a2e] rounded-2xl overflow-hidden">
                <SelectItem value="all" className="focus:bg-[#0066CC] focus:text-white transition-colors uppercase font-black">All Flavours</SelectItem>
                {availableFlavours.map(f => (
                  <SelectItem key={f} value={f} className="focus:bg-[#0066CC] focus:text-white transition-colors uppercase font-black">{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Brand Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] ml-2">Select Brand</label>
            <Select value={selectedBrand} onValueChange={setSelectedBrand}>
              <SelectTrigger className="h-16 bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] hover:border-[#0066CC]/50 transition-all rounded-3xl px-6 font-black uppercase tracking-tighter">
                <SelectValue placeholder="All Brands" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 text-[#1a1a2e] rounded-2xl overflow-hidden">
                <SelectItem value="all" className="focus:bg-[#0066CC] focus:text-white transition-colors uppercase font-black">All Brands</SelectItem>
                {brands.map(b => (
                  <SelectItem key={b.id} value={b.id} className="focus:bg-[#0066CC] focus:text-white transition-colors uppercase font-black">{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Pack Size Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] ml-2">Select Pack</label>
            <Select value={selectedPackSize} onValueChange={setSelectedPackSize}>
              <SelectTrigger className="h-16 bg-[#F0F2F5] border-gray-200 text-[#1a1a2e] hover:border-[#0066CC]/50 transition-all rounded-3xl px-6 font-black uppercase tracking-tighter">
                <SelectValue placeholder="All Sizes" />
              </SelectTrigger>
              <SelectContent className="bg-white border-gray-200 text-[#1a1a2e] rounded-2xl overflow-hidden">
                <SelectItem value="all" className="focus:bg-[#0066CC] focus:text-white transition-colors uppercase font-black">All Sizes</SelectItem>
                {availablePackSizes.map(s => (
                  <SelectItem key={s} value={s} className="focus:bg-[#0066CC] focus:text-white transition-colors uppercase font-black">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Product Results */}
      <div className="relative">
        {filteredProducts.length > 0 ? (
          <FonzoProductGrid
            products={filteredProducts}
            storeSlug={storeSlug}
            basePath={basePath}
          />
        ) : (
          <div className="text-center py-40 bg-[#F0F2F5] rounded-[60px] border border-gray-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-20 text-9xl opacity-[0.03] font-black select-none">EMPTY</div>
            <p className="text-3xl font-black text-[#1a1a2e] mb-10 uppercase fonzo-heading">No Results Found. <br /><span className="text-gray-300">Try adjusting your filters.</span></p>
            <button
              onClick={clearFilters}
              className="bg-[#0066CC] text-white hover:bg-[#004999] px-12 py-5 rounded-full font-black uppercase shadow-xl transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
