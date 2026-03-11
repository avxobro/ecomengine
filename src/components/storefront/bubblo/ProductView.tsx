'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Leaf, Star, Droplet, Heart, ChevronLeft, ChevronRight, Apple, ShieldCheck, Sparkles, ArrowRight, Truck, ShoppingBag, RefreshCw, Check } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { toast } from 'sonner';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCcVisa, faCcMastercard, faApplePay, faGooglePay } from '@fortawesome/free-brands-svg-icons';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  compare_at_price?: number;
  is_default: boolean;
  quantity?: number;
  reserved?: number;
  options: Array<{
    option_name: string;
    option_display_name: string;
    value: string;
    display_value: string;
  }>;
}

interface BubbloProductViewProps {
  product: Product & { brand_name?: string; category_name?: string };
  images: Array<{ url: string; alt_text?: string }>;
  variants: ProductVariant[];
  storeSlug: string;
  relatedProducts: any[];
  basePath: string;
  blogPosts?: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    image: string;
  }[];
}

export default function BubbloProductView({
  product,
  images,
  variants,
  storeSlug,
  relatedProducts,
  basePath,
  blogPosts
}: BubbloProductViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { addItem } = useCart();

  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  // Extract unique option types and their values from variants
  const variantOptions = useMemo(() => {
    const optionsMap = new Map<string, Set<string>>();

    variants.forEach(variant => {
      variant.options.forEach(opt => {
        if (!optionsMap.has(opt.option_name)) {
          optionsMap.set(opt.option_name, new Set());
        }
        optionsMap.get(opt.option_name)!.add(JSON.stringify({
          value: opt.value,
          display_value: opt.display_value,
          display_name: opt.option_display_name
        }));
      });
    });

    const result: Record<string, Array<{ value: string; display_value: string; display_name: string }>> = {};
    optionsMap.forEach((values, key) => {
      result[key] = Array.from(values).map(v => JSON.parse(v));
    });

    return result;
  }, [variants]);

  // Initialize selected options with defaults
  useMemo(() => {
    const defaults: Record<string, string> = {};
    const defaultVariant = variants.find(v => v.is_default) || variants[0];

    if (defaultVariant) {
      defaultVariant.options.forEach(opt => {
        defaults[opt.option_name] = opt.value;
      });
    }

    setSelectedOptions(defaults);
  }, [variants]);

  // Find the currently selected variant based on selected options
  const selectedVariant = useMemo(() => {
    return variants.find(variant => {
      return variant.options.every(opt =>
        selectedOptions[opt.option_name] === opt.value
      );
    }) || variants[0];
  }, [variants, selectedOptions]);

  const availableQuantity = selectedVariant
    ? (selectedVariant.quantity || 0) - (selectedVariant.reserved || 0)
    : 0;

  const basePrice = selectedVariant ? parseFloat(selectedVariant.price.toString()) : parseFloat(product.price.toString());
  const subscribePrice = basePrice * 0.85; // 15% discount for subscription

  const handleQuantityChange = (delta: number) => {
    const newQty = Math.max(1, Math.min(availableQuantity, quantity + delta));
    setQuantity(newQty);
  };

  const handleAddToCart = (isSubscription: boolean = false) => {
    if (!selectedVariant) {
      toast.error('Please select a variant');
      return;
    }

    const success = addItem({
      product_id: product.id,
      product_variant_id: selectedVariant.id,
      name: product.name,
      slug: product.slug,
      price: isSubscription ? subscribePrice : basePrice,
      image_url: images[0]?.url,
      brand_name: product.brand_name,
      variant_sku: selectedVariant.sku,
      variant_options: selectedVariant.options.map(o => o.display_value).join(', '),
      isSubscription: isSubscription,
    }, quantity);

    if (!success) {
      toast.error(
        isSubscription
          ? '❌ Cannot add subscription items. Please remove one-time purchase items from your cart first.'
          : '❌ Cannot add one-time purchase items. Please remove subscription items from your cart first.'
      );
      return;
    }

    toast.success(isSubscription ? '✅ Subscription added to cart!' : '✅ Added to cart!');
  };

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [optionName]: value
    }));
  };

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden">
      {/* Background Decorative Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#FF4A5D]/10 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#93D1FD]/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-48 pb-12 relative z-10">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm font-bold mb-8 text-white/50 uppercase tracking-widest">
          <Link href={link('')} className="hover:text-white transition-colors">Home</Link>
          <ChevronRight className="h-4 w-4" />
          <Link href={link('/category/get-your-bubblo')} className="text-white transition-colors">Shop</Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Left Column - Product Image & Thumbnails */}
          <div className="flex flex-col space-y-6">
            <div className="relative group bg-[#1a1f14] rounded-[40px] overflow-hidden aspect-square border border-white/10 shadow-2xl">
              {images.length > 0 ? (
                <>
                  <div className="w-full h-full relative">
                    <img
                      src={images[selectedImageIndex].url}
                      alt={images[selectedImageIndex].alt_text || product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>

                  {/* Navigation Arrows */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                        }}
                        className="absolute left-6 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-[#FF4A5D] text-white p-4 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-100 border border-white/10"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-6 w-6" strokeWidth={3} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                        }}
                        className="absolute right-6 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-[#FF4A5D] text-white p-4 rounded-full backdrop-blur-md transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-100 border border-white/10"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-6 w-6" strokeWidth={3} />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="text-white/20 text-center flex items-center justify-center h-full bg-[#1a1f14]">
                  <div>
                    <p className="text-8xl mb-4">🫧</p>
                    <p className="text-xl font-black bubblo-heading uppercase">No image available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnail Reel */}
            {images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto py-2 scrollbar-hide">
                {images.map((image, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all duration-300 ${selectedImageIndex === idx
                      ? 'border-[#93D1FD] scale-105 shadow-[0_0_20px_rgba(147,209,253,0.3)]'
                      : 'border-white/5 opacity-50 hover:opacity-100 hover:border-white/20'
                      }`}
                  >
                    <img
                      src={image.url}
                      alt={image.alt_text || `${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Product Trust Badges */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
              <div className="bg-[#1a1f14] p-4 rounded-2xl border border-white/5 text-center">
                <Leaf className="h-6 w-6 text-[#93D1FD] mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-white/50">100% Vegan</p>
              </div>
              <div className="bg-[#1a1f14] p-4 rounded-2xl border border-white/5 text-center">
                <Droplet className="h-6 w-6 text-[#93D1FD] mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Low Sugar</p>
              </div>
              <div className="bg-[#1a1f14] p-4 rounded-2xl border border-white/5 text-center">
                <ShieldCheck className="h-6 w-6 text-[#93D1FD] mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Gut Health</p>
              </div>
              <div className="bg-[#1a1f14] p-4 rounded-2xl border border-white/5 text-center">
                <Sparkles className="h-6 w-6 text-[#93D1FD] mx-auto mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-white/50">Natural</p>
              </div>
            </div>
          </div>

          {/* Right Column - Product Details */}
          <div className="flex flex-col">
            {/* Category Tag */}
            {product.category_name && (
              <span className="text-[#93D1FD] font-black text-sm uppercase tracking-[0.2em] mb-4">
                {product.category_name}
              </span>
            )}

            {/* Product Title */}
            <h1 className="text-5xl lg:text-7xl font-black text-white mb-6 leading-none uppercase bubblo-heading">
              {product.name}
            </h1>

            {/* Price Display */}
            {selectedVariant && (
              <div className="mb-8 flex items-baseline gap-4">
                <p className="text-5xl lg:text-6xl font-black text-[#93D1FD] bubblo-heading">
                  £{basePrice.toFixed(2)}
                </p>
                {selectedVariant.compare_at_price && selectedVariant.compare_at_price > basePrice && (
                  <div className="flex flex-col">
                    <p className="text-2xl text-white/30 line-through font-black">
                      £{parseFloat(selectedVariant.compare_at_price.toString()).toFixed(2)}
                    </p>
                    <span className="bg-green-500/10 text-green-400 px-2 py-0.5 rounded text-[10px] font-black uppercase inline-block">
                      Save £{(parseFloat(selectedVariant.compare_at_price.toString()) - basePrice).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Stock Status */}
            {availableQuantity <= 0 && (
              <div className="mb-6 inline-flex items-center gap-2 bg-red-500/10 text-[#FF4A5D] px-4 py-2 rounded-full border border-[#FF4A5D]/20 font-black uppercase text-xs">
                <span className="w-2 h-2 bg-[#FF4A5D] rounded-full animate-pulse"></span>
                Temporarily Out of Stock
              </div>
            )}

            {/* Description */}
            {product.description && (
              <div className="mb-10">
                <div
                  className="text-white/70 leading-relaxed font-bold text-lg [&>p]:mb-4 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-4 [&>li]:mb-2"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}

            {/* Variant Options */}
            <div className="space-y-8 mb-10">
              {Object.entries(variantOptions).map(([optionName, values]) => {
                const displayName = values[0]?.display_name || optionName;

                return (
                  <div key={optionName}>
                    <label className="block text-white/50 font-black mb-4 text-xs uppercase tracking-[0.2em]">
                      Select {displayName}
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {values.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleOptionChange(optionName, option.value)}
                          className={`px-8 py-4 rounded-2xl font-black text-lg transition-all duration-300 shadow-xl active:scale-95 border-2 ${selectedOptions[optionName] === option.value
                            ? 'bg-[#93D1FD] text-black border-[#93D1FD] shadow-[0_0_25px_rgba(147,209,253,0.3)]'
                            : 'bg-[#1a1f14] text-white/70 border-white/10 hover:border-white/30'
                            }`}
                        >
                          {option.display_value}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quantity Selector & ATC */}
            <div className="space-y-6 mb-12">
              <div className="flex flex-col sm:flex-row gap-4 items-stretch">
                {/* Quantity */}
                <div className="flex items-center bg-[#1a1f14] rounded-3xl border border-white/10 p-2">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="w-14 h-14 bg-[#0F140A] text-white/50 hover:text-black hover:bg-[#93D1FD] disabled:opacity-20 rounded-2xl flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Minus className="h-6 w-6" strokeWidth={3} />
                  </button>
                  <span className="flex-1 text-center text-3xl font-black bubblo-heading min-w-[3rem]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= availableQuantity}
                    className="w-14 h-14 bg-[#0F140A] text-white/50 hover:text-black hover:bg-[#93D1FD] disabled:opacity-20 rounded-2xl flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Plus className="h-6 w-6" strokeWidth={3} />
                  </button>
                </div>

                {/* Primary ATC - Subscription */}
                <button
                  onClick={() => handleAddToCart(true)}
                  disabled={availableQuantity === 0 || !selectedVariant}
                  className="flex-1 bg-[#93D1FD] hover:bg-white text-black py-6 rounded-3xl font-black text-xl shadow-[0_15px_35px_-10px_rgba(147,209,253,0.4)] transition-all active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed group"
                >
                  <div className="flex flex-col items-center justify-center">
                    <span className="uppercase tracking-widest text-sm mb-1 group-hover:text-black/70">Subscribe & Save 15%</span>
                    <span className="bubblo-heading text-2xl">£{(subscribePrice * quantity).toFixed(2)}</span>
                  </div>
                </button>
              </div>

              {/* Secondary ATC - One Time */}
              <button
                onClick={() => handleAddToCart(false)}
                disabled={availableQuantity === 0 || !selectedVariant}
                className="w-full bg-[#1a1f14] hover:bg-[#FF4A5D] text-white py-5 rounded-3xl font-black text-lg border border-white/10 hover:border-[#FF4A5D] transition-all active:scale-95 disabled:opacity-30"
              >
                <div className="flex items-center justify-center gap-4">
                  <span className="uppercase tracking-widest text-sm">One-Time Purchase</span>
                  <span className="bubblo-heading text-xl">£{(basePrice * quantity).toFixed(2)}</span>
                </div>
              </button>

              <div className="flex items-center justify-center gap-3 py-3 px-4 border border-white/5 rounded-2xl bg-white/5">
                <Truck className="h-4 w-4 text-[#93D1FD] flex-shrink-0" />
                <p className="text-[10px] font-black uppercase text-white/50 tracking-widest italic">
                  Free standard shipping on orders over £40
                </p>
              </div>
            </div>

            {/* Info Accordion - Dark Style */}
            <div className="space-y-4">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="nutrition" className="border border-white/10 rounded-[32px] px-8 mb-4 bg-[#1a1f14] overflow-hidden group">
                  <AccordionTrigger className="hover:no-underline py-6">
                    <div className="flex items-center gap-4">
                      <Droplet className="h-6 w-6 text-[#93D1FD]" />
                      <span className="text-xl font-black text-white uppercase tracking-tight bubblo-heading">Nutrition Facts</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pb-8">
                      <p className="text-sm font-black text-white/30 mb-6 uppercase tracking-widest">Per Can</p>
                      <div className="space-y-3">
                        {[
                          ['Calories', '20'],
                          ['Saturates', '0g'],
                          ['Carbs', '5g'],
                          ['Sugars', '5g'],
                          ['Fibre', '1.5g'],
                          ['Protein', '0.1g'],
                          ['Salt', 'Trace']
                        ].map(([label, value]) => (
                          <div key={label} className="flex justify-between py-3 border-b border-white/5">
                            <span className="font-bold text-white/70">{label}</span>
                            <span className="font-black text-white">{value}</span>
                          </div>
                        ))}
                      </div>
                      <p className="mt-8 text-[11px] text-white/30 leading-relaxed italic font-medium">
                        * Based on standard UK nutritional guidelines. Bubblo contains zero artificial sweeteners.
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="ingredients" className="border border-white/10 rounded-[32px] px-8 bg-[#1a1f14] overflow-hidden group">
                  <AccordionTrigger className="hover:no-underline py-6">
                    <div className="flex items-center gap-4">
                      <Apple className="h-6 w-6 text-[#93D1FD]" />
                      <span className="text-xl font-black text-white uppercase tracking-tight bubblo-heading">The Good Stuff</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pb-8">
                      <p className="text-white/70 leading-relaxed font-bold text-lg">
                        Carbonated reverse osmosis water, raw organic cane sugar, plant-based prebiotics, vegetable glycerine, natural fruit extracts, vitamin C, and zero artificial nasties.
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Payment Icons */}
            <div className="mt-16 text-center">
              <div className="flex items-center justify-center gap-3 text-[10px] font-black text-white/20 uppercase tracking-[0.4em] mb-4">
                <ShieldCheck className="h-4 w-4" />
                Secure Checkout Powered By Stripe
              </div>
              <div className="flex items-center justify-center gap-6 opacity-40">
                <FontAwesomeIcon icon={faCcVisa} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faCcMastercard} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faApplePay} style={{ height: '2.5rem', width: 'auto' }} />
                <FontAwesomeIcon icon={faGooglePay} style={{ height: '2.5rem', width: 'auto' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section - Premium Dark */}
        {relatedProducts.length > 0 && (
          <div className="mt-40 border-t border-white/5 pt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-[#FF4A5D] font-black uppercase tracking-[0.3em] text-xs">Recommended</span>
                <h2 className="text-5xl lg:text-7xl font-black text-white bubblo-heading leading-none uppercase">More Fizz, <br />More Benefits</h2>
              </div>
              <Link
                href={link('/category/get-your-bubblo')}
                className="inline-flex items-center gap-3 bg-white/5 hover:bg-white/10 text-white px-8 py-4 rounded-full border border-white/10 font-black transition-all group"
              >
                View All Flavours
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.map((relatedProduct: any) => (
                <Link
                  key={relatedProduct.id}
                  href={`${basePath}/${relatedProduct.slug}`}
                  className="group relative bg-[#1a1f14] rounded-[40px] border border-white/5 overflow-hidden transition-all duration-500 hover:border-white/20 hover:-translate-y-2 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]"
                >
                  <div className="aspect-[4/5] overflow-hidden relative">
                    {relatedProduct.image_url ? (
                      <img
                        src={relatedProduct.image_url}
                        alt={relatedProduct.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#0F140A] text-6xl">🫧</div>
                    )}
                    {/* Hover Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-[#000000] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <button className="w-full bg-white text-black font-black py-4 rounded-2xl uppercase tracking-widest text-sm shadow-2xl">
                        Shop Flavour
                      </button>
                    </div>
                  </div>
                  <div className="p-8">
                    <h3 className="text-xl font-black text-white mb-2 line-clamp-1 uppercase bubblo-heading group-hover:text-[#93D1FD] transition-colors text-center">
                      {relatedProduct.name}
                    </h3>
                    <p className="text-3xl font-black text-[#93D1FD] bubblo-heading text-center">
                      £{parseFloat(relatedProduct.price).toFixed(2)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Blogs Section - Modern Minimalist Dark */}
        {blogPosts && blogPosts.length > 0 && (
          <div className="mt-40">
            <h2 className="text-5xl lg:text-7xl font-black text-white mb-16 uppercase bubblo-heading text-center italic tracking-tight">The Bubblo Digest</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {blogPosts.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`${basePath}/blog/${post.slug}`}
                  className="group"
                >
                  <article className="relative space-y-6">
                    <div className="aspect-[16/10] rounded-[32px] overflow-hidden relative border border-white/5">
                      {post.image ? (
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover grayscale brightness-75 group-hover:grayscale-0 group-hover:brightness-100 transition-all duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="bg-[#1a1f14] h-full flex items-center justify-center text-4xl">✍️</div>
                      )}
                      <div className="absolute top-6 left-6">
                        <span className="bg-white text-black px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Article</span>
                      </div>
                    </div>

                    <div className="px-2">
                      <h3 className="text-2xl font-black text-white mb-4 uppercase leading-tight group-hover:text-[#93D1FD] transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-white/40 text-sm font-bold leading-relaxed line-clamp-2 mb-6">
                        {post.excerpt}
                      </p>
                      <div className="inline-flex items-center gap-2 text-[#FF4A5D] font-black uppercase text-xs tracking-widest group-hover:gap-4 transition-all">
                        Read full story
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
