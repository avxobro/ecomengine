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
    <footer className="bg-[#0F140A]">
      {/* Newsletter Section */}
      <Newsletter storeId={store.id} />

      {/* Main Footer */}
      <div className="bg-[#0F140A] py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* Brand Column */}
            <div>
              <Link href={link('')} className="mb-4 block hover:opacity-80 transition-opacity">
                <img
                  src="/images/content/bubblo-black-logo.png"
                  alt="Bubblo"
                  className="h-12 w-auto brightness-0 invert"
                />
              </Link>
              <p className="text-white text-sm leading-relaxed font-medium mb-6">
                Say goodbye to sugar crashes and hello to a happier gut. Bubblo combines the nostalgic soda flavors you love with plant-based prebiotics and just a fraction of the sugar. It’s the fizzy treat your body actually wants.
              </p>
            </div>

            {/* Links Wrapper */}
            <div className="grid grid-cols-2 gap-8 col-span-1 xl:col-span-2">
              {/* Customer Service */}
              <div>
                <h4 className="text-lg font-black mb-4 text-white">Help & Support</h4>
                <ul className="space-y-3">
                  <li>
                    <Link href={link('/shipping')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Shipping Info
                    </Link>
                  </li>
                  <li>
                    <Link href={link('/refunds')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Returns & Refunds
                    </Link>
                  </li>
                  <li>
                    <Link href={link('/faq')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Common Questions
                    </Link>
                  </li>
                  <li>
                    <Link href={link('/contact')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Contact Us
                    </Link>
                  </li>
                </ul>
              </div>

              {/* About Bubblo */}
              <div>
                <h4 className="text-lg font-black mb-4 text-white bubblo-font">About Bubblo</h4>
                <ul className="space-y-3">
                  <li>
                    <Link href={link('/why-bubblo')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Why Bubblo?
                    </Link>
                  </li>
                  <li>
                    <Link href={link('/our-story')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Our Story
                    </Link>
                  </li>
                  <li>
                    <Link href={link('/wholesale')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      Wholesale
                    </Link>
                  </li>
                  <li>
                    <Link href={link('/blog')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                      News & Updates
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="border-t-2 border-white/10 mt-10 pt-8">
            <div className="flex flex-col xl:flex-row justify-between items-center gap-4 mb-4">
              <p className="text-white text-sm font-medium">
                © {new Date().getFullYear()} Fairway Distribution Ltd | Company: 12957989
              </p>
              <div className="flex gap-6 text-sm">
                <Link href={link('/privacy')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                  Privacy
                </Link>
                <Link href={link('/terms-of-service')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                  Terms
                </Link>
                <Link href={link('/cookies')} className="text-white hover:text-[#E8E6FF] transition-colors font-medium">
                  Cookies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

