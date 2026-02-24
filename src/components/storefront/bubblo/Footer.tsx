import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import Newsletter from './Newsletter';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCcVisa,
  faCcMastercard,
  faApplePay,
  faGooglePay,
} from '@fortawesome/free-brands-svg-icons';
// FontAwesome solid icons not installed, using Lucide for shield instead

interface StorefrontFooterProps {
  store: Store;
  basePath: string; // "" for custom domains, "/bubblo" for localhost
}

export default function Footer({ store, basePath }: StorefrontFooterProps) {
  const link = (path: string) => path === '' ? (basePath || '/') : `${basePath}${path}`;

  return (
    <footer className="bg-[#000000] border-t border-white/5 pt-24 pb-12 font-alan relative overflow-hidden">
      {/* Decorative Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-[#FF4A5D]/5 rounded-full blur-[150px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 mb-24">

          {/* Brand & Mission Column */}
          <div className="lg:col-span-5 space-y-12">
            <Link href={link('')} className="inline-block group">
              <img
                src="/images/content/bubblo-black-logo.png"
                alt="Bubblo"
                className="h-14 w-auto brightness-0 invert transition-transform duration-500 group-hover:scale-105"
              />
            </Link>

            <div className="space-y-6">
              <h3 className="text-3xl font-black text-white uppercase italic bubblo-heading leading-tight">
                Join the <span className="text-[#93D1FD]">Prebiotic</span> <br />Revolution
              </h3>
              <p className="text-white/40 text-lg font-bold italic uppercase tracking-tighter max-w-sm leading-relaxed">
                The future of soda is functional. Get priority intel on new drops and secret transmissions.
              </p>
            </div>
          </div>

          {/* Links Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-12 pt-4">
            {/* Intel Center */}
            <div className="space-y-8">
              <h4 className="text-xs font-black text-[#FF4A5D] uppercase tracking-[0.5em] italic">Intel Center</h4>
              <nav className="flex flex-col gap-6">
                {[
                  { name: 'Why Bubblo?', href: '/why-bubblo' },
                  { name: 'Our Science', href: '/why-bubblo#deep-dive' },
                  { name: 'The Journal', href: '/blog' },
                  { name: 'Wholesale', href: '/wholesale' }
                ].map((item) => (
                  <Link key={item.name} href={link(item.href)} className="text-white hover:text-[#93D1FD] font-black text-xl uppercase italic transition-colors flex items-center gap-2 group">
                    {item.name}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </Link>
                ))}
              </nav>
            </div>

            {/* Support Hub */}
            <div className="space-y-8">
              <h4 className="text-xs font-black text-[#93D1FD] uppercase tracking-[0.5em] italic">Support Hub</h4>
              <nav className="flex flex-col gap-6">
                {[
                  { name: 'Shipping', href: '/shipping' },
                  { name: 'Refund Policy', href: '/refunds' },
                  { name: 'Common Qs', href: '/faq' },
                  { name: 'Direct Comms', href: '/contact' }
                ].map((item) => (
                  <Link key={item.name} href={link(item.href)} className="text-white hover:text-[#FF4A5D] font-black text-xl uppercase italic transition-colors flex items-center gap-2 group">
                    {item.name}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </Link>
                ))}
              </nav>
            </div>

            {/* Social Signal */}
            <div className="space-y-8 col-span-2 md:col-span-1">
              <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.5em] italic">Social Signals</h4>
              <div className="flex gap-4">
                {[
                  { icon: Instagram, href: 'https://instagram.com' },
                  { icon: Facebook, href: 'https://facebook.com' },
                  { icon: Twitter, href: 'https://twitter.com' }
                ].map((social, i) => (
                  <a key={i} href={social.href} target="_blank" rel="noreferrer" className="w-14 h-14 bg-[#1a1f14] border border-white/5 rounded-2xl flex items-center justify-center text-white/40 hover:text-white hover:border-white/20 transition-all hover:scale-110">
                    <social.icon className="h-6 w-6" strokeWidth={2} />
                  </a>
                ))}
              </div>
              <div className="pt-8">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest leading-loose">
                  © {new Date().getFullYear()} FAIRWAY DISTRIBUTION <br />
                  CO: 12957989 | UK DOMAIN
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full Wide Newsletter Section */}
        <div className="mb-24 py-16 px-10 md:px-20 bg-[#1a1f14] rounded-[60px] border border-white/5 shadow-2xl relative group overflow-hidden">
          <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform italic font-black text-8xl select-none">JOIN</div>
          <div className="max-w-3xl">
            <h4 className="text-3xl font-black text-white uppercase italic bubblo-heading mb-4">Frequency Injection</h4>
            <p className="text-white/40 text-lg font-bold italic uppercase tracking-tighter mb-10 max-w-lg">
              Enter your secure transmission coordinates to receive priority drops and exclusive offers.
            </p>
            <Newsletter storeId={store.id} />
          </div>
        </div>

        {/* Global Footer Bottom */}
        <div className="border-t border-white/5 pt-12 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex flex-wrap justify-center gap-10">
            {[
              { name: 'Privacy Shield', href: '/privacy' },
              { name: 'Combat Systems Protocol', href: '/terms-of-service' },
              { name: 'Cookie Policy', href: '/cookies' }
            ].map((policy) => (
              <Link key={policy.name} href={link(policy.href)} className="text-[10px] font-black text-white hover:text-[#93D1FD] uppercase tracking-[0.3em] transition-colors italic">
                {policy.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-6 opacity-40">
            <FontAwesomeIcon icon={faCcVisa} className="h-6 w-auto text-white" />
            <FontAwesomeIcon icon={faCcMastercard} className="h-6 w-auto text-white" />
            <FontAwesomeIcon icon={faApplePay} className="h-8 w-auto text-white" />
            <FontAwesomeIcon icon={faGooglePay} className="h-6 w-auto text-white" />
            <div className="h-6 w-px bg-white/20 mx-2"></div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#93D1FD]" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest italic">Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
