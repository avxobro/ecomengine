'use client';

import { Store } from '@/lib/types';
import Link from 'next/link';
import { ArrowRight, Droplets, Flame, Sparkles, ThumbsUp, Truck, Phone, ShoppingBag, ChevronRight } from 'lucide-react';

interface FonzoHomeProps {
  store: Store;
  products: any[];
  basePath?: string;
  firstCategorySlug?: string;
}

/* ──────────────────────────────────────────────
   Flavour definitions — colour-coded per spec
   ────────────────────────────────────────────── */
const FLAVOURS = [
  { name: 'Blue Raspberry', colour: '#0088FF', bg: 'bg-[#0088FF]', text: 'text-white' },
  { name: 'Lemon & Lime', colour: '#00CC44', bg: 'bg-[#00CC44]', text: 'text-white' },
  { name: 'Orange', colour: '#FF8800', bg: 'bg-[#FF8800]', text: 'text-white' },
  { name: 'Mango', colour: '#FFCC00', bg: 'bg-[#FFCC00]', text: 'text-[#1a1a2e]' },
  { name: 'Cola', colour: '#CC0000', bg: 'bg-[#CC0000]', text: 'text-white' },
];

const PROOF_POINTS = [
  { icon: Droplets, label: 'Zero Sugar' },
  { icon: Flame, label: 'Only 50 Calories' },
  { icon: Sparkles, label: 'No Aspartame' },
  { icon: ThumbsUp, label: 'Great Taste' },
];

export default function FonzoHome({ store, products, basePath = '', firstCategorySlug = 'drinks' }: FonzoHomeProps) {
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <div className="overflow-x-hidden bg-white">

      {/* ═══════════════════════════════════════════
          SECTION 1 — HERO
          ═══════════════════════════════════════════ */}
      <section className="relative bg-gradient-to-br from-[#0066CC] via-[#0055B0] to-[#003D80] overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
          <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-white rounded-full blur-[150px]"></div>
        </div>
        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 opacity-5">
          <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] bg-[#FFD000] rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-32 lg:py-40 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left — Messaging */}
            <div className="text-center lg:text-left">
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white leading-[0.95] tracking-tight fonzo-heading uppercase mb-6">
                Zero Sugar.<br />
                <span className="text-[#FFD000]">Big Flavour.</span>
              </h1>

              <p className="text-xl sm:text-2xl md:text-3xl text-white/80 font-bold uppercase tracking-wide fonzo-font mb-10">
                Everyday Refreshment.
              </p>

              {/* Proof-point icons */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-4 sm:gap-6 mb-10">
                {PROOF_POINTS.map((point) => (
                  <div key={point.label} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2">
                    <point.icon className="h-5 w-5 text-[#FFD000]" strokeWidth={2.5} />
                    <span className="text-white text-sm font-bold fonzo-font">{point.label}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link
                  href={link(`/category/${firstCategorySlug}`)}
                  className="bg-[#FFD000] text-[#002244] hover:bg-white px-10 py-5 rounded-xl font-black text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 group fonzo-font uppercase tracking-wide"
                >
                  Shop Now
                  <ArrowRight className="h-6 w-6 group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                </Link>
                <a
                  href="#flavours"
                  className="bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white hover:text-[#0066CC] px-10 py-5 rounded-xl font-black text-lg transition-all flex items-center justify-center fonzo-font uppercase tracking-wide"
                >
                  Explore Flavours
                </a>
              </div>
            </div>

            {/* Right — Visual placeholder */}
            <div className="relative flex items-center justify-center">
              <div className="relative w-full max-w-md mx-auto">
                {/* Glow behind can */}
                <div className="absolute inset-0 bg-[#FFD000]/20 rounded-full blur-[80px] scale-75"></div>
                {/* Can placeholder */}
                <div className="relative bg-gradient-to-b from-[#0088FF] to-[#0066CC] rounded-3xl p-8 md:p-12 border border-white/20 shadow-2xl text-center">
                  <div className="text-white/20 text-8xl md:text-9xl font-black fonzo-heading">F</div>
                  <p className="text-white font-black text-xl fonzo-heading uppercase mt-4">Blue Raspberry</p>
                  <p className="text-white/60 font-bold text-sm fonzo-font mt-2">Sugar Free Carbonated Soft Drink</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 2 — FLAVOUR GRID
          ═══════════════════════════════════════════ */}
      <section id="flavours" className="bg-[#F0F2F5] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.3em] text-sm mb-4 block fonzo-font">Our Range</span>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-[#1a1a2e] fonzo-heading uppercase tracking-tight">
              Pick Your Flavour
            </h2>
          </div>

          {/* Flavour Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {FLAVOURS.map((flavour) => (
              <div
                key={flavour.name}
                className={`${flavour.bg} rounded-2xl p-6 md:p-8 text-center transition-all hover:scale-105 hover:shadow-xl group`}
              >
                {/* Can icon placeholder */}
                <div className={`w-16 h-24 md:w-20 md:h-28 mx-auto mb-4 rounded-lg bg-white/20 flex items-center justify-center ${flavour.text}`}>
                  <span className="text-3xl md:text-4xl font-black fonzo-heading opacity-60">F</span>
                </div>
                <h3 className={`${flavour.text} font-black text-sm md:text-base fonzo-heading uppercase`}>
                  {flavour.name}
                </h3>
                <p className={`${flavour.text} opacity-70 text-xs font-bold fonzo-font mt-1`}>
                  Zero Sugar
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href={link(`/category/${firstCategorySlug}`)}
              className="inline-flex items-center gap-2 bg-[#0066CC] text-white hover:bg-[#004999] px-8 py-4 rounded-xl font-bold text-base transition-all fonzo-font uppercase tracking-wide"
            >
              View All Products
              <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 3 — COMMERCIAL DIVIDER BAR
          ═══════════════════════════════════════════ */}
      <section className="bg-[#0066CC] py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 text-center">
            {[
              { icon: '🍔', label: 'Perfect for Meal Deals' },
              { icon: '🔁', label: 'Consistent Supply' },
              { icon: '💰', label: 'Great Value' },
              { icon: '🔥', label: 'High Demand Flavours' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-3">
                <span className="text-3xl md:text-4xl">{item.icon}</span>
                <span className="text-white font-bold text-sm md:text-base fonzo-font uppercase tracking-wide">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 4 — BUSINESS SECTION
          Stock Fonzo in 3 easy steps
          ═══════════════════════════════════════════ */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <span className="text-[#0066CC] font-black uppercase tracking-[0.3em] text-sm mb-4 block fonzo-font">For Business</span>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-[#1a1a2e] fonzo-heading uppercase tracking-tight">
              Stock Fonzo in 3 Easy Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {/* Step 1 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 bg-[#0066CC] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform">
                <Phone className="h-10 w-10 text-white" strokeWidth={2} />
              </div>
              <div className="absolute top-8 left-[60%] hidden md:block w-full border-t-2 border-dashed border-[#0066CC]/20"></div>
              <span className="inline-block bg-[#FFD000] text-[#002244] text-sm font-black px-4 py-1 rounded-full mb-4 fonzo-font">Step 1</span>
              <h3 className="text-xl font-black text-[#1a1a2e] fonzo-heading uppercase mb-3">Get in Touch</h3>
              <p className="text-gray-500 font-medium fonzo-font leading-relaxed">
                Contact our team to discuss your needs. We'll find the right package for your business.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 bg-[#0066CC] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform">
                <Truck className="h-10 w-10 text-white" strokeWidth={2} />
              </div>
              <div className="absolute top-8 left-[60%] hidden md:block w-full border-t-2 border-dashed border-[#0066CC]/20"></div>
              <span className="inline-block bg-[#FFD000] text-[#002244] text-sm font-black px-4 py-1 rounded-full mb-4 fonzo-font">Step 2</span>
              <h3 className="text-xl font-black text-[#1a1a2e] fonzo-heading uppercase mb-3">We Deliver</h3>
              <p className="text-gray-500 font-medium fonzo-font leading-relaxed">
                Fast, reliable delivery straight to your door. Consistent supply you can count on.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative text-center group">
              <div className="w-20 h-20 bg-[#0066CC] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform">
                <ShoppingBag className="h-10 w-10 text-white" strokeWidth={2} />
              </div>
              <span className="inline-block bg-[#FFD000] text-[#002244] text-sm font-black px-4 py-1 rounded-full mb-4 fonzo-font">Step 3</span>
              <h3 className="text-xl font-black text-[#1a1a2e] fonzo-heading uppercase mb-3">Start Selling</h3>
              <p className="text-gray-500 font-medium fonzo-font leading-relaxed">
                Stock your shelves and watch Fonzo fly. Bold flavours your customers will love.
              </p>
            </div>
          </div>

          <div className="text-center mt-14">
            <Link
              href={link('/wholesale')}
              className="inline-flex items-center gap-3 bg-[#0066CC] text-white hover:bg-[#004999] px-10 py-5 rounded-xl font-black text-lg shadow-lg hover:shadow-xl transition-all fonzo-font uppercase tracking-wide"
            >
              Become a Stockist
              <ArrowRight className="h-6 w-6" strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          SECTION 5 — AVAILABILITY / PARTNERS
          "Coming Soon To" — Launch phase
          ═══════════════════════════════════════════ */}
      <section className="bg-[#1a1a2e] py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-[#FFD000] font-black uppercase tracking-[0.3em] text-sm mb-4 block fonzo-font">Availability</span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white fonzo-heading uppercase tracking-tight mb-6">
            Coming Soon To
          </h2>
          <p className="text-white/50 text-lg font-medium fonzo-font max-w-2xl mx-auto mb-14">
            Fonzo is rolling out to retailers and food service outlets across the UK. Get in touch to be among the first to stock us.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-4xl mx-auto">
            {[
              { label: 'Fast Food Chains', icon: '🍟' },
              { label: 'Takeaways', icon: '🥡' },
              { label: 'Independent Restaurants', icon: '🍽️' },
              { label: 'Convenience Stores', icon: '🏪' },
            ].map((venue) => (
              <div
                key={venue.label}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 hover:border-[#FFD000]/30 hover:bg-white/10 transition-all group"
              >
                <span className="text-4xl md:text-5xl block mb-4 group-hover:scale-110 transition-transform">{venue.icon}</span>
                <h3 className="text-white font-bold text-sm md:text-base fonzo-font uppercase">{venue.label}</h3>
              </div>
            ))}
          </div>

          <div className="mt-14">
            <Link
              href={link('/contact')}
              className="inline-flex items-center gap-3 bg-[#FFD000] text-[#002244] hover:bg-white px-10 py-5 rounded-xl font-black text-lg shadow-lg hover:shadow-xl transition-all fonzo-font uppercase tracking-wide"
            >
              Get in Touch
              <ArrowRight className="h-6 w-6" strokeWidth={2.5} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
