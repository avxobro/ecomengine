import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StorefrontFooterProps {
  store: Store;
}

export default function Footer({ store }: StorefrontFooterProps) {
  return (
    <footer className="bg-black text-white">
      {/* Top Section with Gradient */}
      <div className="bg-gradient-to-r from-[#DC2626] via-[#F97316] to-[#FBBF24] py-1">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Zap className="h-8 w-8 text-[#FCD34D]" />
            <h3 className="text-3xl font-black text-white">GET ENERGIZED!</h3>
            <Zap className="h-8 w-8 text-[#FCD34D]" />
          </div>
          <p className="text-white/95 font-semibold mb-6 text-lg">
            Join our VIP list for exclusive drops and crazy deals
          </p>
          <div className="flex gap-3 max-w-lg mx-auto">
            <input
              type="email"
              placeholder="Your email address"
              className="flex-1 px-6 py-4 rounded-full text-gray-900 font-medium focus:outline-none focus:ring-4 focus:ring-[#FBBF24]"
            />
            <button className="bg-black hover:bg-gray-900 text-white px-8 py-4 rounded-full font-bold transition-colors shadow-lg">
              JOIN NOW
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Column */}
            <div>
              <h3 className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#EF4444] to-[#FBBF24] mb-4">
                FONZO
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-6">
                Premium fizzy drinks delivered to your door. Energy, flavor, and pure refreshment in every sip.
              </p>
              
              {/* Social Media */}
              <div className="flex gap-3">
                <a href="#" className="bg-gradient-to-br from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] p-3 rounded-full transition-all hover:scale-110">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="bg-gradient-to-br from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] p-3 rounded-full transition-all hover:scale-110">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="bg-gradient-to-br from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] p-3 rounded-full transition-all hover:scale-110">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="bg-gradient-to-br from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] p-3 rounded-full transition-all hover:scale-110">
                  <Youtube className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Quick Shop */}
            <div>
              <h4 className="text-sm font-black mb-4 text-[#EF4444] uppercase tracking-wider">
                Quick Shop
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link href={`/${store.slug}`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    All Drinks
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    New Releases
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    Best Sellers
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    Bundle Deals
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-sm font-black mb-4 text-[#EF4444] uppercase tracking-wider">
                Support
              </h4>
              <ul className="space-y-3">
                <li>
                  <Link href={`/${store.slug}/account/dashboard`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/shipping`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/refunds`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    Returns & Refunds
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/faq`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/contact`} className="text-gray-300 hover:text-[#EF4444] transition-colors font-medium">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-black mb-4 text-[#EF4444] uppercase tracking-wider">
                Contact Us
              </h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-gray-300">
                  <Mail className="h-4 w-4 text-[#EF4444]" />
                  <span className="text-sm">info@drinkfonzo.com</span>
                </li>
                <li className="flex items-center gap-2 text-gray-300">
                  <Phone className="h-4 w-4 text-[#EF4444]" />
                  <span className="text-sm">0800 FONZO UK</span>
                </li>
                <li className="flex items-start gap-2 text-gray-300">
                  <MapPin className="h-4 w-4 mt-0.5 text-[#EF4444]" />
                  <span className="text-sm">United Kingdom</span>
                </li>
              </ul>

              <div className="mt-6">
                <Link href={`/${store.slug}`}>
                  <Button className="w-full bg-gradient-to-r from-[#DC2626] to-[#F97316] hover:from-[#B91C1C] hover:to-[#EA580C] text-white font-bold">
                    Get in Touch
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-black border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} Fonzo. All rights reserved. Powered by pure energy! ⚡
            </p>
            <div className="flex gap-6 text-sm">
              <Link href={`/${store.slug}/privacy`} className="text-gray-400 hover:text-[#EF4444] transition-colors font-medium">
                Privacy
              </Link>
              <Link href={`/${store.slug}/terms-of-service`} className="text-gray-400 hover:text-[#EF4444] transition-colors font-medium">
                Terms
              </Link>
              <Link href={`/${store.slug}/cookies`} className="text-gray-400 hover:text-[#EF4444] transition-colors font-medium">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

