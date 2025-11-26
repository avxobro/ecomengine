import Link from 'next/link';
import { Store } from '@/lib/types';

interface StorefrontFooterProps {
  store: Store;
  basePath: string;
}

export default function Footer({ store, basePath }: StorefrontFooterProps) {
  // Helper to create links
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Store Info */}
          <div>
            <h3 className="text-lg font-bold mb-4">{store.name}</h3>
            {store.description && (
              <p className="text-gray-400 text-sm">{store.description}</p>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Shop</h4>
            <ul className="space-y-2">
              <li>
                <Link href={link('')} className="text-gray-400 hover:text-white text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link href={link('')} className="text-gray-400 hover:text-white text-sm">
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <Link href={link('/account/dashboard')} className="text-gray-400 hover:text-white text-sm">
                  My Account
                </Link>
              </li>
              <li>
                <Link href={link('/shipping')} className="text-gray-400 hover:text-white text-sm">
                  Shipping Info
                </Link>
              </li>
              <li>
                <Link href={link('/refunds')} className="text-gray-400 hover:text-white text-sm">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link href={link('/faq')} className="text-gray-400 hover:text-white text-sm">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href={link('/contact')} className="text-gray-400 hover:text-white text-sm">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Information</h4>
            <ul className="space-y-2">
              <li>
                <Link href={link('/privacy')} className="text-gray-400 hover:text-white text-sm">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href={link('/terms-of-service')} className="text-gray-400 hover:text-white text-sm">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href={link('/cookies')} className="text-gray-400 hover:text-white text-sm">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href={link('/contact')} className="text-gray-400 hover:text-white text-sm">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} {store.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

