import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import Newsletter from './Newsletter';

interface StorefrontFooterProps {
  store: Store;
  basePath: string; // "" for custom domains, "/bubblo" for localhost
}

export default function Footer({ store, basePath }: StorefrontFooterProps) {
  // Helper to create links - uses "/" for home on custom domains
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <footer className="bg-[#FFEE3E]">
      {/* Newsletter Section */}
      <Newsletter storeId={store.id} />

      {/* Main Footer */}
      <div className="bg-[#FFEE3E] py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Brand Column */}
            <div>
              <Link href={link('')} className="mb-4 block hover:opacity-80 transition-opacity">
                <img 
                  src="/images/content/bubblo-white-logo.png" 
                  alt="Bubblo" 
                  className="h-12 w-auto"
                />
              </Link>
              <p className="text-[#0F140A] text-sm leading-relaxed font-medium mb-6">
                Your destination for refreshing prebiotic sodas. Quality, taste, and gut health in every can!
              </p>
              
              {/* Social Media */}
              <div className="flex gap-3">
                <a href="#" className="bg-[#0F140A] hover:bg-[#FF4A5D] text-white p-3 rounded-full transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="bg-[#0F140A] hover:bg-[#FF4A5D] text-white p-3 rounded-full transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="bg-[#0F140A] hover:bg-[#FF4A5D] text-white p-3 rounded-full transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="text-lg font-black mb-4 text-[#0F140A]">Help & Support</h4>
              <ul className="space-y-3">
                <li>
                  <Link href={link('/account/dashboard')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                    My Account
                  </Link>
                </li>
                <li>
                  <Link href={link('/shipping')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link href={link('/refunds')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                    Returns & Refunds
                  </Link>
                </li>
                <li>
                  <Link href={link('/faq')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link href={link('/contact')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-lg font-black mb-4 text-[#0F140A]">Get in Touch</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-[#0F140A]">
                  <Mail className="h-4 w-4" />
                  <span className="text-sm font-medium">hello@drinkbubblo.com</span>
                </li>
                <li className="flex items-center gap-2 text-[#0F140A]">
                  <Phone className="h-4 w-4" />
                  <span className="text-sm font-medium">020712345678</span>
                </li>
                <li className="flex items-start gap-2 text-[#0F140A]">
                  <MapPin className="h-4 w-4 mt-0.5" />
                  <span className="text-sm font-medium">United Kingdom</span>
                </li>
              </ul>

              <div className="mt-6">
                <Link href={link('/contact')} className="inline-block bg-[#FF4A5D] text-white hover:bg-[#0F140A] hover:text-white font-bold px-6 py-3 rounded-lg transition-colors">
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-black mb-4 text-[#0F140A] bubblo-font">About Bubblo</h4>
              <ul className="space-y-3">
                <li>
                  <Link href={link('/why-bubblo')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Why Bubblo?
                  </Link>
                </li>
                <li>
                  <Link href={link('/our-story')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href={link('/wholesale')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Wholesale
                  </Link>
                </li>
                <li>
                  <Link href={link('/blog')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-bold bubblo-font">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t-2 border-[#0F140A]/10 mt-10 pt-8">
            <div className="flex flex-col xl:flex-row justify-between items-center gap-4 mb-4">
              <p className="text-[#0F140A] text-sm font-medium">
                © {new Date().getFullYear()} Bubblo. All rights reserved. Keeping you refreshed! 🫧
              </p>
              <div className="flex gap-6 text-sm">
                <Link href={link('/privacy')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                  Privacy
                </Link>
                <Link href={link('/terms-of-service')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                  Terms
                </Link>
                <Link href={link('/cookies')} className="text-[#0F140A] hover:text-[#FF4A5D] transition-colors font-medium">
                  Cookies
                </Link>
              </div>
            </div>
            <div className="text-[#0F140A] text-xs font-medium text-center xl:text-left opacity-75">
              <p>Fairway Distribution Ltd | Company number: 12957989</p>
              <p>Registered Address: 26 Chorley New Road, Bolton, United Kingdom, BL1 4AP</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

