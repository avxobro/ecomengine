import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StorefrontFooterProps {
  store: Store;
}

export default function Footer({ store }: StorefrontFooterProps) {
  return (
    <footer className="bg-gradient-to-br from-[#581C87] via-[#7C3AED] to-[#BE185D] text-white">
      {/* Newsletter Section */}
      <div className="bg-gradient-to-r from-[#EC4899] to-[#F97316] py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-2">Stay Refreshed!</h3>
          <p className="text-white/90 mb-4">Get exclusive deals and new product alerts</p>
          <div className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-full bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FBBF24]"
            />
            <button className="bg-[#581C87] hover:bg-[#7C3AED] text-white px-6 py-3 rounded-full font-semibold transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div>
            <div className="bg-white text-[#8B5CF6] px-4 py-2 rounded-full font-black text-xl inline-block mb-4">
              BUBBLO
            </div>
            <p className="text-[#E9D5FF] text-sm leading-relaxed">
              Your destination for refreshing drinks and beverages. Quality, taste, and bubbles guaranteed!
            </p>
            
            {/* Social Media */}
            <div className="flex gap-3 mt-6">
              <a href="#" className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[#FBBF24]">Shop</h4>
            <ul className="space-y-3">
              <li>
                <Link href={`/${store.slug}`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  Special Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-[#FBBF24]">Help & Support</h4>
            <ul className="space-y-3">
              <li>
                <Link href={`/${store.slug}/account/dashboard`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}/shipping`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}/refunds`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}/faq`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href={`/${store.slug}/contact`} className="text-[#E9D5FF] hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-bold mb-4 text-yellow-300">Get in Touch</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-[#E9D5FF]">
                <Mail className="h-4 w-4" />
                <span className="text-sm">hello@drinkbubblo.com</span>
              </li>
              <li className="flex items-center gap-2 text-[#E9D5FF]">
                <Phone className="h-4 w-4" />
                <span className="text-sm">0800 BUBBLO</span>
              </li>
              <li className="flex items-start gap-2 text-[#E9D5FF]">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span className="text-sm">United Kingdom</span>
              </li>
            </ul>

            <div className="mt-6">
              <Link href={`/${store.slug}`}>
                <Button className="bg-[#FBBF24] text-[#581C87] hover:bg-[#FCD34D] font-bold">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#7C3AED] mt-10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[#E9D5FF] text-sm">
            © {new Date().getFullYear()} Bubblo. All rights reserved. Keeping you refreshed! 🥤
          </p>
          <div className="flex gap-6 text-sm">
            <Link href={`/${store.slug}/privacy`} className="text-[#E9D5FF] hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href={`/${store.slug}/terms-of-service`} className="text-[#E9D5FF] hover:text-white transition-colors">
              Terms
            </Link>
            <Link href={`/${store.slug}/cookies`} className="text-[#E9D5FF] hover:text-white transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

