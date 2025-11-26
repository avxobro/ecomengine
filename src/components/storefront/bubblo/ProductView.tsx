'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Leaf, Star, Droplet, ArrowLeft, Heart } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import { toast } from 'sonner';

interface BubbloProductViewProps {
  product: Product & { brand_name?: string; category_name?: string };
  images: Array<{ url: string; alt_text?: string }>;
  availableQuantity: number;
  storeSlug: string;
  relatedProducts: any[];
  basePath: string;
}

export default function BubbloProductView({ 
  product, 
  images, 
  availableQuantity, 
  storeSlug,
  relatedProducts,
  basePath
}: BubbloProductViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedFlavor, setSelectedFlavor] = useState('original');
  const [selectedPack, setSelectedPack] = useState('4-pack');
  const { addItem } = useCart();

  const basePrice = parseFloat(product.price.toString());
  const subscribePrice = basePrice * 0.85; // 15% discount for subscription
  
  const handleQuantityChange = (delta: number) => {
    const newQty = Math.max(1, Math.min(availableQuantity, quantity + delta));
    setQuantity(newQty);
  };

  const handleAddToCart = (isSubscription: boolean = false) => {
    addItem({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      price: isSubscription ? subscribePrice : basePrice,
      image_url: images[0]?.url,
      brand_name: product.brand_name,
    }, quantity);
    
    toast.success(isSubscription ? '✅ Subscription added to cart!' : '✅ Added to cart!');
  };

  return (
    <div className="bg-[#8BD2FC] min-h-screen">
      {/* Back Button */}
      <div className="bg-[#FFEE3E] py-4">
        <div className="max-w-7xl mx-auto px-4">
          <Link 
            href={basePath || '/'}
            className="inline-flex items-center gap-2 text-[#0F140A] hover:text-[#FF4A5D] font-bold transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Shop
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-12 pb-0">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Product Image & Thumbnails */}
          <div>
            {/* Brand Header */}
            <div className="mb-6">
              <h3 className="text-[#0F140A] font-black text-3xl">BUBBLO</h3>
            </div>

            {/* Main Product Image */}
            <div className="bg-white rounded-3xl overflow-hidden mb-6 aspect-square">
              {images.length > 0 ? (
                <img
                  src={images[0].url}
                  alt={images[0].alt_text || product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-gray-400 text-center flex items-center justify-center h-full">
                  <div>
                    <p className="text-6xl mb-4">🫧</p>
                    <p className="font-medium">No image available</p>
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {images.length > 1 && (
              <div className="grid grid-cols-3 gap-4">
                {images.slice(0, 3).map((image, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-2xl aspect-square overflow-hidden cursor-pointer hover:ring-4 hover:ring-[#FF4A5D] transition-all">
                    <img
                      src={image.url}
                      alt={image.alt_text || `${product.name} ${idx + 1}`}
                      className="w-full h-full object-contain p-4"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Product Details */}
          <div>
            {/* Product Title */}
            <h1 className="text-5xl font-black text-[#0F140A] mb-6 leading-tight uppercase">
              {product.name}
            </h1>

            {/* Benefits Icons */}
            <div className="flex gap-4 mb-8">
              <div className="flex flex-col items-center">
                <div className="bg-[#0F140A] w-16 h-16 rounded-full flex items-center justify-center mb-2">
                  <Leaf className="h-8 w-8 text-white" />
                </div>
                <span className="text-xs font-bold text-[#0F140A]">Vegan</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-[#FFEE3E] w-16 h-16 rounded-full flex items-center justify-center mb-2">
                  <Star className="h-8 w-8 text-[#FF4A5D]" />
                </div>
                <span className="text-xs font-bold text-[#0F140A]">Zero Sugar</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-[#FF4A5D] w-16 h-16 rounded-full flex items-center justify-center mb-2">
                  <Droplet className="h-8 w-8 text-white" />
                </div>
                <span className="text-xs font-bold text-[#0F140A]">Prebiotic</span>
              </div>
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

            {/* Flavor Selector */}
            <div className="mb-6">
              <label htmlFor="flavor" className="block text-[#0F140A] font-black mb-3 text-lg">
                Flavour
              </label>
              <select
                id="flavor"
                value={selectedFlavor}
                onChange={(e) => setSelectedFlavor(e.target.value)}
                className="w-full px-6 py-4 rounded-full border-2 border-[#0F140A] text-[#0F140A] font-bold text-lg focus:outline-none focus:ring-2 focus:ring-[#FF4A5D] bg-white"
              >
                <option value="original">Original</option>
                <option value="strawberry">Strawberry</option>
                <option value="mango">Mango</option>
                <option value="blue-raspberry">Blue Raspberry</option>
                <option value="passion-fruit">Passion Fruit</option>
              </select>
            </div>

            {/* Pack Size Selector */}
            <div className="mb-6">
              <div className="flex items-center justify-between border-2 border-[#0F140A] rounded-full p-2">
                <button
                  onClick={() => setSelectedPack('4-pack')}
                  className={`flex-1 py-3 rounded-full font-black text-lg transition-all ${
                    selectedPack === '4-pack'
                      ? 'bg-[#0F140A] text-white'
                      : 'text-[#0F140A] hover:bg-gray-100'
                  }`}
                >
                  4 Pack
                </button>
                <button
                  onClick={() => setSelectedPack('12-pack')}
                  className={`flex-1 py-3 rounded-full font-black text-lg transition-all ${
                    selectedPack === '12-pack'
                      ? 'bg-[#0F140A] text-white'
                      : 'text-[#0F140A] hover:bg-gray-100'
                  }`}
                >
                  12 Pack
                </button>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="mb-8">
              <div className="flex items-center justify-center gap-6 bg-gray-50 rounded-full py-4 px-8 max-w-sm">
                <button
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-colors"
                >
                  <Minus className="h-6 w-6" />
                </button>
                <span className="text-3xl font-black text-[#0F140A] min-w-[3rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= availableQuantity}
                  className="bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-colors"
                >
                  <Plus className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="space-y-4 mb-6">
              <button
                onClick={() => handleAddToCart(true)}
                disabled={availableQuantity === 0}
                className="w-full bg-[#FF4A5D] hover:bg-[#0F140A] disabled:bg-gray-300 text-white py-6 rounded-full font-black text-xl shadow-xl hover:shadow-2xl transition-all"
              >
                <div className="flex flex-col items-center">
                  <span>Subscribe & Save</span>
                  <span className="text-2xl">£{(subscribePrice * quantity).toFixed(2)}</span>
                </div>
              </button>

              <button
                onClick={() => handleAddToCart(false)}
                disabled={availableQuantity === 0}
                className="w-full bg-[#0F140A] hover:bg-[#FF4A5D] disabled:bg-gray-300 text-white py-6 rounded-full font-black text-xl shadow-xl hover:shadow-2xl transition-all"
              >
                <div className="flex flex-col items-center">
                  <span>One-Time Purchase</span>
                  <span className="text-2xl">£{(basePrice * quantity).toFixed(2)}</span>
                </div>
              </button>
            </div>

            {/* Stock Status */}
            <div className="mb-6 text-center">
              {availableQuantity > 0 ? (
                <p className="text-[#0F140A] font-bold">
                  ✓ In Stock ({availableQuantity} available)
                </p>
              ) : (
                <p className="text-[#FF4A5D] font-bold">
                  ✗ Out of Stock
                </p>
              )}
            </div>

            {/* Disclaimer */}
            <div className="bg-[#FFEE3E] rounded-2xl p-6 text-center mb-16">
              <p className="text-sm text-[#0F140A] font-medium leading-relaxed">
                * These statements have not been evaluated by the Food and Drug Administration.
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="bg-[#0F140A] w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] pt-20 pb-16">
            <div className="max-w-7xl mx-auto px-4 md:px-8">
              <h2 className="text-5xl font-black text-white mb-10 text-center uppercase font-zalando">You May Also Like</h2>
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

