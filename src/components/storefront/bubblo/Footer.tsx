import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface StorefrontFooterProps {
  store: Store;
}

export default function Footer({ store }: StorefrontFooterProps) {
  return (
    <footer className="bg-[#0F140A]">
      {/* Newsletter Section */}
      <div className="bg-[#FFEE3E] py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h3 className="text-3xl font-black mb-2 text-[#0F140A] uppercase font-zalando">Stay Refreshed!</h3>
          <p className="text-[#0F140A] mb-6 font-bold font-alan">Get exclusive deals and new product alerts</p>
          <div className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-full bg-white text-[#0F140A] placeholder:text-gray-500 focus:outline-none focus:ring-4 focus:ring-[#FF4A5D] font-medium shadow-md"
            />
            <button className="bg-[#FF4A5D] hover:bg-[#0F140A] text-white px-8 py-3 rounded-full font-black transition-all duration-300 shadow-lg hover:shadow-xl uppercase">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="bg-[#0F140A] py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Brand Column */}
            <div>
              <div className="text-white font-black text-2xl mb-4">
                BUBBLO
              </div>
              <p className="text-white text-sm leading-relaxed font-medium mb-6">
                Your destination for refreshing prebiotic sodas. Quality, taste, and gut health in every can!
              </p>
              
              {/* Social Media */}
              <div className="flex gap-3">
                <a href="#" className="bg-[#8BD2FC] hover:bg-[#FF4A5D] text-[#0F140A] hover:text-white p-3 rounded-full transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="bg-[#8BD2FC] hover:bg-[#FF4A5D] text-[#0F140A] hover:text-white p-3 rounded-full transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="bg-[#8BD2FC] hover:bg-[#FF4A5D] text-[#0F140A] hover:text-white p-3 rounded-full transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="text-lg font-black mb-4 text-white">Help & Support</h4>
              <ul className="space-y-3">
                <li>
                  <Link href={`/${store.slug}/account/dashboard`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/shipping`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/refunds`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                    Returns & Refunds
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/faq`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/contact`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-lg font-black mb-4 text-white">Get in Touch</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-white">
                  <Mail className="h-4 w-4" />
                  <span className="text-sm font-medium">hello@drinkbubblo.com</span>
                </li>
                <li className="flex items-center gap-2 text-white">
                  <Phone className="h-4 w-4" />
                  <span className="text-sm font-medium">0800 BUBBLO</span>
                </li>
                <li className="flex items-start gap-2 text-white">
                  <MapPin className="h-4 w-4 mt-0.5" />
                  <span className="text-sm font-medium">United Kingdom</span>
                </li>
              </ul>

              <div className="mt-6">
                <Link href={`/${store.slug}/contact`}>
                  <Button className="bg-[#FF4A5D] text-white hover:bg-[#8BD2FC] hover:text-[#0F140A] font-bold">
                    Contact Us
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-black mb-4 text-white bubblo-font">About Bubblo</h4>
              <ul className="space-y-3">
                <li>
                  <Link href={`/${store.slug}/why-bubblo`} className="text-white hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Why Bubblo?
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/our-story`} className="text-white hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/wholesale`} className="text-white hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Wholesale
                  </Link>
                </li>
                <li>
                  <Link href={`/${store.slug}/blog`} className="text-white hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t-2 border-white/10 mt-10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white text-sm font-medium">
              © {new Date().getFullYear()} Bubblo. All rights reserved. Keeping you refreshed! 🫧
            </p>
            <div className="flex gap-6 text-sm">
              <Link href={`/${store.slug}/privacy`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                Privacy
              </Link>
              <Link href={`/${store.slug}/terms-of-service`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                Terms
              </Link>
              <Link href={`/${store.slug}/cookies`} className="text-white hover:text-[#FF4A5D] transition-colors font-medium">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

