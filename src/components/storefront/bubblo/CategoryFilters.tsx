'use client';

import { useState, useMemo } from 'react';
import { Product } from '@/lib/types';
import BubbloProductGrid from './ProductGrid';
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
      <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-12 border-b border-white/5">
        <div className="flex flex-wrap items-center gap-6">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-4 px-10 py-5 rounded-full font-black text-xs uppercase tracking-[0.2em] transition-all border ${showFilters ? 'bg-white text-black border-white' : 'bg-white/5 text-white/60 border-white/10 hover:border-white/20'
              }`}
          >
            <ListFilter className="h-4 w-4" />
            Filter Collection
            {activeFiltersCount > 0 && (
              <span className="bg-[#FF4A5D] text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] shadow-lg animate-pulse">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-white/30 hover:text-[#FF4A5D] font-black uppercase text-[10px] tracking-widest flex items-center gap-2 transition-colors"
            >
              <X className="h-3 w-3" />
              Clear All
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs font-black uppercase tracking-[0.3em] text-white/20">
          <Sparkles className="h-4 w-4 text-[#93D1FD]" />
          Showing {filteredProducts.length} Results
        </div>
      </div>

      {/* Expanded Filters Panel */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 bg-[#1a1f14] p-12 rounded-[48px] border border-white/5 shadow-3xl animate-in fade-in slide-in-from-top-4 duration-500">
          {/* Flavour Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-2 italic">Select Flavour</label>
            <Select value={selectedFlavour} onValueChange={setSelectedFlavour}>
              <SelectTrigger className="h-16 bg-black border-white/5 text-white hover:border-[#FF4A5D]/50 transition-all rounded-3xl px-6 font-black uppercase italic tracking-tighter">
                <SelectValue placeholder="All Flavours" />
              </SelectTrigger>
              <SelectContent className="bg-[#1a1f14] border-white/5 text-white rounded-2xl overflow-hidden">
                <SelectItem value="all" className="focus:bg-white focus:text-black transition-colors uppercase font-black italic">All Flavours 🫧</SelectItem>
                {availableFlavours.map(f => (
                  <SelectItem key={f} value={f} className="focus:bg-white focus:text-black transition-colors uppercase font-black italic">{f}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Brand Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-2 italic">Select Brand</label>
            <Select value={selectedBrand} onValueChange={setSelectedBrand}>
              <SelectTrigger className="h-16 bg-black border-white/5 text-white hover:border-[#93D1FD]/50 transition-all rounded-3xl px-6 font-black uppercase italic tracking-tighter">
                <SelectValue placeholder="All Brands" />
              </SelectTrigger>
              <SelectContent className="bg-[#1a1f14] border-white/5 text-white rounded-2xl overflow-hidden">
                <SelectItem value="all" className="focus:bg-white focus:text-black transition-colors uppercase font-black italic">All Brands ⚡</SelectItem>
                {brands.map(b => (
                  <SelectItem key={b.id} value={b.id} className="focus:bg-white focus:text-black transition-colors uppercase font-black italic">{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Pack Size Select */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] ml-2 italic">Select Pack</label>
            <Select value={selectedPackSize} onValueChange={setSelectedPackSize}>
              <SelectTrigger className="h-16 bg-black border-white/5 text-white hover:border-white/30 transition-all rounded-3xl px-6 font-black uppercase italic tracking-tighter">
                <SelectValue placeholder="All Sizes" />
              </SelectTrigger>
              <SelectContent className="bg-[#1a1f14] border-white/5 text-white rounded-2xl overflow-hidden">
                <SelectItem value="all" className="focus:bg-white focus:text-black transition-colors uppercase font-black italic">All Sizes 📦</SelectItem>
                {availablePackSizes.map(s => (
                  <SelectItem key={s} value={s} className="focus:bg-white focus:text-black transition-colors uppercase font-black italic">{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {/* Product Results */}
      <div className="relative">
        {filteredProducts.length > 0 ? (
          <BubbloProductGrid
            products={filteredProducts}
            storeSlug={storeSlug}
            basePath={basePath}
          />
        ) : (
          <div className="text-center py-40 bg-[#1a1f14] rounded-[60px] border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-20 text-9xl opacity-[0.02] italic font-black select-none">EMPTY</div>
            <p className="text-3xl font-black text-white mb-10 uppercase italic bubblo-heading">Ghosted. <br /><span className="text-white/20">No Results Found.</span></p>
            <button
              onClick={clearFilters}
              className="bg-white text-black hover:bg-[#FF4A5D] hover:text-white px-12 py-5 rounded-full font-black uppercase italic shadow-3xl transition-all"
            >
              Reset Radar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
