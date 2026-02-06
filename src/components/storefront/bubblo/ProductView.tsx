'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Leaf, Star, Droplet, Heart, ChevronLeft, ChevronRight, Apple } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { toast } from 'sonner';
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
    <div className="bg-[#FFF7E5] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-12 items-start">
          {/* Left Column - Product Image & Thumbnails */}
          <div className="flex flex-col">
            {/* Main Product Image Carousel */}
            <div className="relative group bg-white rounded-3xl overflow-hidden mb-4 aspect-square shadow-lg border-2 border-[#0F140A]/5">
              {images.length > 0 ? (
                <>
                  <div className="w-full h-full relative">
                    <img
                      src={images[selectedImageIndex].url}
                      alt={images[selectedImageIndex].alt_text || product.name}
                      className="w-full h-full object-cover transition-opacity duration-300"
                    />
                  </div>

                  {/* Navigation Arrows (Only if multiple images) */}
                  {images.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                        }}
                        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-[#FF4A5D] hover:text-white text-[#0F140A] p-3 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-100"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="h-6 w-6" strokeWidth={3} />
                      </button>

                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                        }}
                        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-[#FF4A5D] hover:text-white text-[#0F140A] p-3 rounded-full shadow-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 max-md:opacity-100"
                        aria-label="Next image"
                      >
                        <ChevronRight className="h-6 w-6" strokeWidth={3} />
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="text-gray-400 text-center flex items-center justify-center h-full bg-gray-50">
                  <div>
                    <p className="text-6xl mb-4">🫧</p>
                    <p className="font-medium bubblo-heading">No image available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnail Reel */}
            {images.length > 1 && (
              <div
                className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {images.map((image, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === idx
                      ? 'border-[#FF4A5D] ring-2 ring-[#FF4A5D] ring-offset-2'
                      : 'border-gray-200 hover:border-gray-400'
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


          </div>

          {/* Right Column - Product Details */}
          <div>
            {/* Product Badges */}
            <div className="flex gap-2 mb-4">
              <span className="bg-[#0F140A] text-white text-xs font-black px-3 py-1 rounded-full uppercase">
                Vegan
              </span>
              <span className="bg-[#0F140A] text-white text-xs font-black px-3 py-1 rounded-full uppercase">
                Natural Sugar
              </span>
              <span className="bg-[#0F140A] text-white text-xs font-black px-3 py-1 rounded-full uppercase">
                Prebiotic
              </span>
            </div>

            {/* Product Title */}
            <h1 className="text-5xl font-black text-[#0F140A] mb-6 leading-tight uppercase">
              {product.name}
            </h1>

            {/* Price Display */}
            {selectedVariant && (
              <div className="mb-4">
                <div className="flex items-center gap-3">
                  <p className="text-4xl font-black text-[#FF4A5D]">
                    £{basePrice.toFixed(2)}
                  </p>
                  {selectedVariant.compare_at_price && selectedVariant.compare_at_price > basePrice && (
                    <div>
                      <p className="text-xl text-gray-500 line-through">
                        £{parseFloat(selectedVariant.compare_at_price.toString()).toFixed(2)}
                      </p>
                      <p className="text-sm text-green-600 font-semibold">
                        Save £{(parseFloat(selectedVariant.compare_at_price.toString()) - basePrice).toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Stock Status */}
            <div className="mb-6">
              {availableQuantity <= 0 && (
                <p className="text-[#FF4A5D] font-bold">
                  ✗ Out of Stock
                </p>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div className="mb-8">
                <div
                  className="text-[#0F140A] leading-relaxed font-medium [&>p]:mb-4 [&>p]:mt-0 [&>ul]:mb-4 [&>ol]:mb-4 [&>li]:mb-2"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}

            {/* Info Accordion */}
            <div className="mb-8">
              <Accordion type="single" collapsible className="w-full">
                {/* Nutrition Facts Item */}
                <AccordionItem value="nutrition" className="border-2 border-[#0F140A]/5 rounded-2xl px-6 mb-4 bg-gray-50 overflow-hidden">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3">
                      <Droplet className="h-5 w-5 text-[#FF4A5D]" />
                      <span className="text-lg font-black text-[#0F140A] uppercase">Nutrition Facts</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pb-4">
                      <p className="text-sm font-bold text-gray-500 mb-4">(per 100ml)</p>
                      <div className="space-y-1">
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Calories</span>
                          <span className="font-black text-[#0F140A]">18</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Fat</span>
                          <span className="font-black text-[#0F140A]">0 grams</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5 pl-4">
                          <span className="text-[#0F140A]/60 font-bold">Saturates</span>
                          <span className="font-bold text-[#0F140A]">0 grams</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Carbohydrates</span>
                          <span className="font-black text-[#0F140A]">4.5 grams</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5 pl-4">
                          <span className="text-[#0F140A]/60 font-bold">Sugars</span>
                          <span className="font-bold text-[#0F140A]">4.5 grams</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Fibre</span>
                          <span className="font-black text-[#0F140A]">1.2 grams</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Protein</span>
                          <span className="font-black text-[#0F140A]">&#62; 0.1 gram</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Salt</span>
                          <span className="font-black text-[#0F140A]">Trace</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-[#0F140A]/5">
                          <span className="font-bold text-[#0F140A]">Allergens</span>
                          <span className="font-black text-[#0F140A]">None Present</span>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="font-bold text-[#0F140A]">Dietary</span>
                          <span className="font-black text-[#0F140A] text-right">Suitable for Vegetarian / Vegan / Halal / Kosher</span>
                        </div>
                      </div>
                      <p className="mt-4 text-[10px] text-gray-500 leading-tight italic">
                        * Daily values are based on a 2200 calorie diet. Your daily values may be higher or lower depending on your calorie needs.
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {/* Ingredients Item */}
                <AccordionItem value="ingredients" className="border-2 border-[#0F140A]/5 rounded-2xl px-6 bg-gray-50 overflow-hidden">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <div className="flex items-center gap-3">
                      <Apple className="h-5 w-5 text-[#FF4A5D]" />
                      <span className="text-lg font-black text-[#0F140A] uppercase">Ingredients</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pb-6">
                      <p className="text-[#0F140A] leading-relaxed font-bold">
                        Carbonated water, sugar, vegetable glycerine, fibre, acid (citric acid), flavourings (containing stabilisers (E414),(E445)), preservative (potassium sorbate, sodium benzoate), sucralose.
                      </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Variant Options */}
            {Object.entries(variantOptions).map(([optionName, values]) => {
              const displayName = values[0]?.display_name || optionName;

              // If pack_size, use button style
              if (optionName === 'pack_size' && values.length > 1) {
                return (
                  <div key={optionName} className="mb-6">
                    <label className="block text-[#0F140A] font-black mb-3 text-lg">
                      {displayName}
                    </label>
                    <div className="flex items-center justify-between gap-2">
                      {values.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleOptionChange(optionName, option.value)}
                          className={`flex-1 py-3 rounded-full font-black text-lg transition-all cursor-pointer ${selectedOptions[optionName] === option.value
                            ? 'bg-[#FF4A5D] text-white border-2 border-[#FF4A5D]'
                            : 'text-[#0F140A] hover:bg-gray-100 border-2 border-[#ccc]'
                            }`}
                        >
                          {option.display_value}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              // For other options, use dropdown
              return (
                <div key={optionName} className="mb-6">
                  <label htmlFor={optionName} className="block text-[#0F140A] font-black mb-3 text-lg">
                    {displayName}
                  </label>
                  <select
                    id={optionName}
                    value={selectedOptions[optionName] || ''}
                    onChange={(e) => handleOptionChange(optionName, e.target.value)}
                    className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold text-lg focus:outline-none focus:ring-2 focus:ring-[#FF4A5D] bg-white"
                  >
                    {values.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.display_value}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}

            {/* Quantity Selector */}
            <div className="mb-6">
              <div className="flex items-center justify-center gap-4 bg-gray-50 rounded-full py-2 px-6 w-fit mx-auto">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white w-9 h-9 rounded-full flex items-center justify-center font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-xl font-black text-[#0F140A] min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= availableQuantity}
                  className="bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white w-9 h-9 rounded-full flex items-center justify-center font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-3 mb-6">
              <button
                onClick={() => handleAddToCart(true)}
                disabled={availableQuantity === 0 || !selectedVariant}
                className="w-full bg-[#E8E6FF] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-[#0F140A] hover:text-white py-4 rounded-full font-black text-lg shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-2">
                  <span>Subscribe & Save 15%</span>
                  <span className="text-xl">£{(subscribePrice * quantity).toFixed(2)}</span>
                </div>
              </button>

              <button
                onClick={() => handleAddToCart(false)}
                disabled={availableQuantity === 0 || !selectedVariant}
                className="w-full bg-[#93D1FD] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-[#0F140A] hover:text-white py-4 rounded-full font-black text-lg shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-2">
                  <span>One-Time Purchase</span>
                  <span className="text-xl">£{(basePrice * quantity).toFixed(2)}</span>
                </div>
              </button>
            </div>

            {/* Payment Icons */}
            <div className="mb-20 flex justify-center">
              <img
                src="/images/content/cards.png"
                alt="Accepted Payment Methods"
                className="h-8 w-auto opacity-80"
              />
            </div>

          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="bg-[#FFF7E5] w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] pt-20 pb-16">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
              <h2 className="text-5xl font-black text-[#0F140A] mb-10 uppercase bubblo-heading">More Bubbles with Benefits</h2>
              {/* Mobile Carousel - Only visible on smallest screens */}
              <div className="block sm:hidden">
                <Carousel opts={{ align: "start", dragFree: true }} className="w-full">
                  <CarouselContent className="-ml-4">
                    {relatedProducts.map((relatedProduct: any) => (
                      <CarouselItem key={relatedProduct.id} className="pl-4 basis-[85%]">
                        <Link
                          href={`${basePath}/${relatedProduct.slug}`}
                          className="group block bg-white rounded-lg shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
                        >
                          <div className="aspect-square overflow-hidden">
                            {relatedProduct.image_url ? (
                              <img
                                src={relatedProduct.image_url}
                                alt={relatedProduct.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-6xl">
                                🫧
                              </div>
                            )}
                          </div>
                          <div className="p-6 text-center bg-white">
                            <h3 className="font-black text-xl text-[#0F140A] mb-2 line-clamp-2 uppercase bubblo-heading">
                              {relatedProduct.name}
                            </h3>
                            <p className="text-3xl font-black text-[#FF4A5D] bubblo-heading">
                              £{parseFloat(relatedProduct.price).toFixed(2)}
                            </p>
                          </div>
                        </Link>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>
              </div>

              {/* Desktop/Tablet Grid - Hidden on mobile */}
              <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {relatedProducts.map((relatedProduct: any) => (
                  <Link
                    key={relatedProduct.id}
                    href={`${basePath}/${relatedProduct.slug}`}
                    className="group block bg-white rounded-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
                  >
                    {/* Product Image - Edge to edge */}
                    <div className="aspect-square overflow-hidden">
                      {relatedProduct.image_url ? (
                        <img
                          src={relatedProduct.image_url}
                          alt={relatedProduct.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-6xl">
                          🫧
                        </div>
                      )}
                    </div>

                    {/* Product Info - Inside the card, centered */}
                    <div className="p-6 text-center bg-white">
                      <h3 className="font-black text-xl text-[#0F140A] mb-2 line-clamp-2 group-hover:text-[#FF4A5D] transition-colors uppercase bubblo-heading">
                        {relatedProduct.name}
                      </h3>
                      <p className="text-3xl font-black text-[#FF4A5D] bubblo-heading">
                        £{parseFloat(relatedProduct.price).toFixed(2)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Blogs Section */}
        {blogPosts && blogPosts.length > 0 && (
          <div className="bg-[#FFF7E5] w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] py-20 pb-32">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
              <h2 className="text-5xl font-black text-[#0F140A] mb-12 uppercase bubblo-heading text-center">The Bubblo Digest</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {blogPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`${basePath}/blog/${post.slug}`}
                    className="block bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:scale-105"
                  >
                    <article>
                      {/* Article Image */}
                      <div className="h-48 relative overflow-hidden">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="bg-gray-200 h-full flex items-center justify-center">
                            <div className="text-center">
                              <div className="text-4xl mb-2">✍️</div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Article Content */}
                      <div className="p-6">
                        <h3 className="text-xl font-black text-[#0F140A] mb-3 font-alan line-clamp-2 uppercase leading-tight">
                          {post.title}
                        </h3>

                        <p className="text-[#0F140A] text-sm mb-4 leading-relaxed font-medium line-clamp-2">
                          {post.excerpt}
                        </p>

                        <div className="flex items-center text-[#FF4A5D] font-black uppercase text-sm">
                          Read More
                          <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

