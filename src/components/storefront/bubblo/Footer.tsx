import Link from 'next/link';
import { Store } from '@/lib/types';
import { Instagram, Facebook, Twitter, Mail, Phone, MapPin, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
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
    <footer className="bg-[#000000] pt-24 pb-12 font-alan relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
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
                The future of soda is healthy.
              </p>
            </div>
          </div>

          {/* Links Grid */}
          <div className="lg:col-span-7 grid grid-cols-2 md:grid-cols-3 gap-12 pt-4">
            {/* Intel Center */}
            <div className="space-y-8">
              <h4 className="text-xs font-black text-[#FF4A5D] uppercase tracking-[0.5em] italic">Information</h4>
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
              <h4 className="text-xs font-black text-[#93D1FD] uppercase tracking-[0.5em] italic">Support</h4>
              <nav className="flex flex-col gap-6">
                {[
                  { name: 'Shipping', href: '/shipping' },
                  { name: 'Refunds', href: '/refunds' },
                  { name: 'FAQs', href: '/faq' },
                  { name: 'Contact', href: '/contact' }
                ].map((item) => (
                  <Link key={item.name} href={link(item.href)} className="text-white hover:text-[#FF4A5D] font-black text-xl uppercase italic transition-colors flex items-center gap-2 group">
                    {item.name}
                    <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                  </Link>
                ))}
              </nav>
            </div>

            {/* Social Signal */}
            <div className="space-y-8 col-span-2 md:col-span-1 flex flex-col items-center md:items-start text-center md:text-left">
              <h4 className="text-xs font-black text-white/20 uppercase tracking-[0.5em] italic">Social Media</h4>
              <div className="flex gap-4 justify-center md:justify-start">
                {[
                  { icon: Instagram, href: 'https://instagram.com', color: 'text-pink-400' },
                  { icon: Facebook, href: 'https://facebook.com', color: 'text-blue-400' },
                  { icon: Twitter, href: 'https://twitter.com', color: 'text-sky-400' }
                ].map((social, i) => (
                  <a key={i} href={social.href} target="_blank" rel="noreferrer" className={`w-14 h-14 bg-[#1a1f14] border border-white/5 rounded-2xl flex items-center justify-center ${social.color} hover:text-white hover:border-white/20 transition-all hover:scale-110`}>
                    <social.icon className="h-6 w-6" strokeWidth={2} />
                  </a>
                ))}
              </div>
              <div className="pt-8">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest leading-loose">
                  © FAIRWAY DISTRIBUTION LTD <br />
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Global Footer Bottom */}
        <div className="border-t border-white/5 pt-12 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex flex-wrap justify-center gap-10">
            {[
              { name: 'Privacy', href: '/privacy' },
              { name: 'Terms', href: '/terms-of-service' },
              { name: 'Cookies', href: '/cookies' }
            ].map((policy) => (
              <Link key={policy.name} href={link(policy.href)} className="text-[10px] font-black text-white hover:text-[#93D1FD] uppercase tracking-[0.3em] transition-colors italic">
                {policy.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-center gap-6 opacity-40">
            <FontAwesomeIcon icon={faCcVisa} style={{ height: '2.5rem', width: 'auto', color: 'white' }} />
            <FontAwesomeIcon icon={faCcMastercard} style={{ height: '2.5rem', width: 'auto', color: 'white' }} />
            <FontAwesomeIcon icon={faApplePay} style={{ height: '2.5rem', width: 'auto', color: 'white' }} />
            <FontAwesomeIcon icon={faGooglePay} style={{ height: '2.5rem', width: 'auto', color: 'white' }} />
          </div>
        </div>
      </div>
    </footer>
  );
}
