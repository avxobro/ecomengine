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
          src="/images/hero/happy-people-drinking-bubblo-a-probiotic-soda.jpg"
          alt="Happy people drinking Bubblo"
          className="w-full h-full object-cover"
        />
        {/* Gradient overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#8B5CF6]/40 via-[#EC4899]/30 to-[#F97316]/40"></div>
        {/* Dark overlay on left for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-transparent"></div>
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
            <span className="block text-[#FFF]">Actually Does Good</span>
          </h1>

          {/* Description */}
          <p className="text-xl md:text-2xl text-white/95 mb-8 leading-relaxed">
            Delicious prebiotic sodas packed with flavor and wellness. 
            Zero guilt, maximum refreshment. Your gut will thank you! 🫧
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={`/${store.slug}/category/drinks`} className="flex-1 sm:flex-initial">
              <Button 
                size="lg"
                className="w-full sm:w-auto bg-white text-[#8B5CF6] hover:bg-[#FCD34D] hover:text-[#581C87] font-bold text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all"
              >
                Shop Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 to-transparent"></div>
    </div>
  );
}

