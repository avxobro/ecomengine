import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import Newsletter from './Newsletter';

interface StorefrontFooterProps {
  store: Store;
  basePath: string;
}

export default function Footer({ store, basePath }: StorefrontFooterProps) {
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <footer className="bg-[#002244]">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="md:max-w-md">
              <h3 className="text-2xl md:text-3xl font-black text-white fonzo-heading uppercase tracking-tight mb-2">
                Stay in the Loop
              </h3>
              <p className="text-white/50 text-sm font-medium fonzo-font">
                Be first to hear about new flavours, stockist updates and exclusive offers.
              </p>
            </div>
            <div className="flex-1 md:max-w-lg">
              <Newsletter storeId={store.id} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Brand Column */}
            <div>
              <Link href={link('')} className="text-white font-black text-2xl mb-4 block hover:text-[#FFD000] transition-colors fonzo-heading">
                FONZO
              </Link>
              <p className="text-white/70 text-sm leading-relaxed font-medium mb-6 fonzo-font">
                Sugar-free carbonated soft drinks. Bold flavour, zero sugar, perfect with food.
              </p>

              {/* Social Media */}
              <div className="flex gap-3">
                <a href="#" className="bg-white/10 hover:bg-[#FFD000] text-white hover:text-[#002244] p-3 rounded-full transition-colors">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="bg-white/10 hover:bg-[#FFD000] text-white hover:text-[#002244] p-3 rounded-full transition-colors">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="bg-white/10 hover:bg-[#FFD000] text-white hover:text-[#002244] p-3 rounded-full transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
              </div>
            </div>

            {/* Customer Service */}
            <div>
              <h4 className="text-lg font-black mb-4 text-white fonzo-heading">Info</h4>
              <ul className="space-y-3">
                <li>
                  <Link href={link('/shipping')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Shipping Info
                  </Link>
                </li>
                <li>
                  <Link href={link('/refunds')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Returns & Refunds
                  </Link>
                </li>
                <li>
                  <Link href={link('/faq')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Common Questions
                  </Link>
                </li>
                <li>
                  <Link href={link('/contact')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-lg font-black mb-4 text-white fonzo-heading">Get in Touch</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-2 text-white/70">
                  <Mail className="h-4 w-4" />
                  <span className="text-sm font-medium fonzo-font">hello@drinkfonzo.com</span>
                </li>
                <li className="flex items-center gap-2 text-white/70">
                  <Phone className="h-4 w-4" />
                  <span className="text-sm font-medium fonzo-font">01706334913</span>
                </li>
                <li className="flex items-start gap-2 text-white/70">
                  <MapPin className="h-4 w-4 mt-0.5" />
                  <span className="text-sm font-medium fonzo-font">United Kingdom</span>
                </li>
              </ul>

              <div className="mt-6">
                <Link href={link('/contact')} className="inline-block bg-[#FFD000] text-[#002244] hover:bg-white font-bold px-6 py-3 rounded-lg transition-colors fonzo-font">
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-black mb-4 text-white fonzo-heading">About Fonzo</h4>
              <ul className="space-y-3">
                <li>
                  <Link href={link('/why-fonzo')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Why Fonzo?
                  </Link>
                </li>
                <li>
                  <Link href={link('/our-story')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href={link('/wholesale')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Wholesale
                  </Link>
                </li>
                <li>
                  <Link href={link('/blog')} className="text-white/70 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                    Blog
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-white/10 mt-10 pt-8">
            <div className="flex flex-col xl:flex-row justify-between items-center gap-4 mb-4">
              <p className="text-white/60 text-sm font-medium fonzo-font">
                &copy; {new Date().getFullYear()} Fonzo. All rights reserved.
              </p>
              <div className="flex gap-6 text-sm">
                <Link href={link('/privacy')} className="text-white/60 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                  Privacy
                </Link>
                <Link href={link('/terms-of-service')} className="text-white/60 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                  Terms
                </Link>
                <Link href={link('/cookies')} className="text-white/60 hover:text-[#FFD000] transition-colors font-medium fonzo-font">
                  Cookies
                </Link>
              </div>
            </div>
            <div className="text-white/40 text-xs font-medium text-center xl:text-left fonzo-font">
              <p>Fairway Distribution Ltd | Company number: 12957989</p>
              <p>Registered Address: Unit 2, Park Works, River Street, Heywood, OL10 4AB</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
