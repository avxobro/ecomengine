import Link from 'next/link';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HeroProps {
  store: Store;
}

export default function Hero({ store }: HeroProps) {
  return (
    <div className="relative bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#F97316] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="/images/hero/happy-people-drinking-bubblo-a-probiotic-soda.webp"
          alt="Happy people drinking Bubblo"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#8B5CF6]/20 via-[#EC4899]/15 to-[#F97316]/20"></div>
      </div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-32">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
            <Sparkles className="h-4 w-4 text-[#FCD34D]" />
            <span className="text-sm font-semibold text-white">Prebiotic Goodness in Every Sip</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
            Refreshment That
            <span className="block text-[#FCD34D]">Actually Does Good</span>
          </h1>

          {/* Description */}
          <p className="text-xl md:text-2xl text-white/95 mb-8 leading-relaxed">
            Delicious prebiotic sodas packed with flavor and wellness. 
            Zero guilt, maximum refreshment. Your gut will thank you! 🫧
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={`/${store.slug}`} className="flex-1 sm:flex-initial">
              <Button 
                size="lg"
                className="w-full sm:w-auto bg-white text-[#8B5CF6] hover:bg-[#FCD34D] hover:text-[#581C87] font-bold text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all"
              >
                Shop Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            
            <Link href={`/${store.slug}`} className="flex-1 sm:flex-initial">
              <Button 
                size="lg"
                variant="outline"
                className="w-full sm:w-auto bg-white/10 backdrop-blur-sm text-white border-2 border-white hover:bg-white hover:text-[#8B5CF6] font-bold text-lg px-8 py-6"
              >
                Learn More
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-12 pt-12 border-t border-white/30">
            <div>
              <p className="text-3xl md:text-4xl font-black text-white mb-1">100%</p>
              <p className="text-sm text-white/80">Natural</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-black text-white mb-1">0g</p>
              <p className="text-sm text-white/80">Sugar</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-black text-white mb-1">5★</p>
              <p className="text-sm text-white/80">Rated</p>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 to-transparent"></div>
    </div>
  );
}

