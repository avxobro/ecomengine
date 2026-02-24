import Link from 'next/link';
import { Store } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HeroProps {
  store: Store;
}

export default function Hero({ store }: HeroProps) {
  return (
    <div className="relative bg-[#FFFFFF] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src="/images/hero/happypeople.png"
          alt="Happy people drinking Bubblo"
          className="w-full h-full object-cover opacity-70"
        />
        {/* Gradient overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/60 via-[#FFFFFF]/40 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-32">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-[#FF4A5D] px-6 py-3 rounded-full mb-6 shadow-lg">
            <Sparkles className="h-5 w-5 text-[#FF4A5D]" />
            <span className="text-sm font-bold text-[#0F140A] uppercase tracking-wide">Prebiotic Goodness in Every Sip</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-black text-[#0F140A] mb-6 leading-tight">
            Refreshment That
            <span className="block text-[#0F140A]">Actually Does Good</span>
          </h1>

          {/* Description */}
          <p className="text-xl md:text-2xl text-[#0F140A] mb-8 leading-relaxed font-medium">
            Delicious prebiotic sodas packed with flavor and wellness.
            Zero guilt, maximum refreshment. Your gut will thank you! 🫧
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link href={`/${store.slug}`} className="flex-1 sm:flex-initial">
              <Button
                size="lg"
                className="w-full sm:w-auto bg-[#FF4A5D] text-white hover:bg-[#0F140A] hover:text-white font-bold text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all"
              >
                Shop Flavours
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href={`/${store.slug}/why-bubblo`} className="flex-1 sm:flex-initial">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto bg-white/90 text-[#0F140A] hover:bg-[#FF4A5D] border-2 border-[#0F140A] font-bold text-lg px-8 py-6 shadow-xl hover:shadow-2xl transition-all"
              >
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

