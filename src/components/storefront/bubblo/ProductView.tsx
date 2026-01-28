'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Leaf, Star, Droplet, Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { toast } from 'sonner';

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
}

export default function BubbloProductView({
  product,
  images,
  variants,
  storeSlug,
  relatedProducts,
  basePath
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
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-[60%_40%] gap-12 items-start">
          {/* Left Column - Product Image & Thumbnails */}
          <div className="flex flex-col">
            {/* Main Product Image Carousel */}
            <div className="relative group bg-white rounded-3xl overflow-hidden mb-6 aspect-square shadow-lg border-2 border-[#0F140A]/5">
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

                      {/* Dot Indicators */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        {images.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedImageIndex(idx)}
                            className={`w-3 h-3 rounded-full transition-all shadow-sm ${selectedImageIndex === idx
                              ? 'bg-[#FF4A5D] w-8'
                              : 'bg-white/80 hover:bg-white'
                              }`}
                            aria-label={`Go to slide ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="text-gray-400 text-center flex items-center justify-center h-full bg-gray-50">
                  <div>
                    <p className="text-6xl mb-4">🫧</p>
                    <p className="font-medium font-zalando">No image available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Benefits Badges */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#0F140A] rounded-xl p-4 text-center border-2 border-[#0F140A]">
                <Leaf className="h-6 w-6 text-white mx-auto mb-2" />
                <span className="text-sm font-black text-white uppercase">Vegan</span>
              </div>
              <div className="bg-[#FFEE3E] rounded-xl p-4 text-center border-2 border-[#0F140A]">
                <Star className="h-6 w-6 text-[#FF4A5D] mx-auto mb-2" />
                <span className="text-sm font-black text-[#0F140A] uppercase">Zero Sugar</span>
              </div>
              <div className="bg-[#FF4A5D] rounded-xl p-4 text-center border-2 border-[#0F140A]">
                <Droplet className="h-6 w-6 text-white mx-auto mb-2" />
                <span className="text-sm font-black text-white uppercase">Prebiotic</span>
              </div>
            </div>
          </div>

          {/* Right Column - Product Details */}
          <div>
            {/* Brand */}
            <div className="mb-2">
              <p className="text-sm text-[#0F140A] font-medium uppercase">
                {product.brand_name || 'BUBBLO'}
              </p>
            </div>

            {/* Product Title */}
            <h1 className="text-5xl font-black text-[#0F140A] mb-6 leading-tight uppercase">
              {product.name}
            </h1>

            {/* Price Display */}
            {selectedVariant && (
              <div className="mb-4">
                <div className="flex items-center gap-3">
                  <p className="text-4xl font-black text-[#0F140A]">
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
              {availableQuantity > 0 ? (
                <p className="text-[#0F140A] font-bold">
                  ✓ In Stock
                </p>
              ) : (
                <p className="text-[#FF4A5D] font-bold">
                  ✗ Out of Stock
                </p>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <div className="mb-8">
                <div
                  className="text-[#0F140A] leading-relaxed font-medium"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}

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
                    <div className="flex items-center justify-between border-2 border-[#0F140A] rounded-full p-2">
                      {values.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => handleOptionChange(optionName, option.value)}
                          className={`flex-1 py-3 rounded-full font-black text-lg transition-all cursor-pointer ${selectedOptions[optionName] === option.value
                            ? 'bg-[#0F140A] text-white'
                            : 'text-[#0F140A] hover:bg-gray-100'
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
            <div className="mb-8">
              <div className="flex items-center justify-center gap-6 bg-gray-50 rounded-full py-4 px-8 w-full">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="h-6 w-6" />
                </button>
                <span className="text-3xl font-black text-[#0F140A] min-w-[3rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= availableQuantity}
                  className="bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-4 mb-6">
              <button
                onClick={() => handleAddToCart(true)}
                disabled={availableQuantity === 0 || !selectedVariant}
                className="w-full bg-[#FFEE3E] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-[#0F140A] hover:text-white py-6 rounded-full font-black text-xl shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="flex flex-col items-center">
                  <span>Subscribe & Save 15%</span>
                  <span className="text-2xl">£{(subscribePrice * quantity).toFixed(2)}</span>
                </div>
              </button>

              <button
                onClick={() => handleAddToCart(false)}
                disabled={availableQuantity === 0 || !selectedVariant}
                className="w-full bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white py-6 rounded-full font-black text-xl shadow-xl hover:shadow-2xl transition-all cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="flex flex-col items-center">
                  <span>One-Time Purchase</span>
                  <span className="text-2xl">£{(basePrice * quantity).toFixed(2)}</span>
                </div>
              </button>
            </div>

            {/* Payment Icons */}
            <div className="mb-6 flex justify-center">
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
          <div className="bg-[#8BD2FC] w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] pt-20 pb-16">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
              <h2 className="text-5xl font-black text-[#0F140A] mb-10 text-center uppercase font-zalando">You May Also Like</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                      <h3 className="font-black text-xl text-[#0F140A] mb-2 line-clamp-2 group-hover:text-[#FF4A5D] transition-colors uppercase font-zalando">
                        {relatedProduct.name}
                      </h3>
                      <p className="text-3xl font-black text-[#FF4A5D] font-zalando">
                        £{parseFloat(relatedProduct.price).toFixed(2)}
                      </p>
                    </div>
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

