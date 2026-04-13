'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Cookie } from 'lucide-react';
import Link from 'next/link';

interface CookieBannerProps {
  basePath?: string;
}

export default function CookieBanner({ basePath = '' }: CookieBannerProps) {
  const [showBanner, setShowBanner] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true, // Always true, can't be disabled
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    setMounted(true);
    // Check if user has already made a choice (only after hydration)
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Show banner after a short delay for better UX
      setTimeout(() => setShowBanner(true), 500);
    } else {
      // Load saved preferences
      try {
        const saved = JSON.parse(consent);
        setPreferences(saved);
        applyCookieConsent(saved);
      } catch (e) {
        // Invalid stored data, show banner again
        setShowBanner(true);
      }
    }
  }, []);

  const applyCookieConsent = (prefs: typeof preferences) => {
    // Set cookies based on preferences
    document.cookie = `cookie-consent=accepted; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`;
    document.cookie = `cookie-preferences=${JSON.stringify(prefs)}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`;

    // Enable/disable analytics and marketing scripts based on preferences
    if (prefs.analytics) {
      // Enable analytics (Google Analytics, etc.)
      if (typeof window !== 'undefined') {
        (window as any).dataLayer = (window as any).dataLayer || [];
        // Add your analytics initialization here
      }
    }

    if (prefs.marketing) {
      // Enable marketing cookies (Facebook Pixel, etc.)
      // Add your marketing script initialization here
    }
  };

  const handleAcceptAll = () => {
    const allAccepted = {
      essential: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(allAccepted);
    applyCookieConsent(allAccepted);
    localStorage.setItem('cookie-consent', JSON.stringify(allAccepted));
    setShowBanner(false);
    setShowPreferences(false);
  };

  const handleRejectAll = () => {
    const rejected = {
      essential: true,
      analytics: false,
      marketing: false,
    };
    setPreferences(rejected);
    applyCookieConsent(rejected);
    localStorage.setItem('cookie-consent', JSON.stringify(rejected));
    setShowBanner(false);
    setShowPreferences(false);
  };

  const handleSavePreferences = () => {
    applyCookieConsent(preferences);
    localStorage.setItem('cookie-consent', JSON.stringify(preferences));
    setShowBanner(false);
    setShowPreferences(false);
  };

  if (!mounted || !showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#0066CC] border-t-4 border-[#002244] shadow-2xl animate-in slide-in-from-bottom duration-300">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {!showPreferences ? (
          // Main Banner
          <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Cookie className="h-6 w-6 text-[#FFD000]" />
                <h3 className="text-lg font-black text-white uppercase fonzo-font">
                  Cookie Preferences
                </h3>
              </div>
              <p className="text-white/80 font-medium leading-relaxed">
                We use cookies to enhance your browsing experience, serve personalized content, and analyze our traffic.
                By clicking "Accept All", you consent to our use of cookies.{' '}
                <Link
                  href={`${basePath}/cookies`}
                  className="underline font-bold hover:text-[#FFD000] transition-colors"
                >
                  Learn more
                </Link>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Button
                onClick={() => setShowPreferences(true)}
                variant="outline"
                className="bg-white text-[#002244] hover:bg-[#F0F2F5] border-2 border-white font-black uppercase"
              >
                Customize
              </Button>
              <Button
                onClick={handleRejectAll}
                variant="outline"
                className="bg-white text-[#002244] hover:bg-gray-200 border-2 border-white font-black uppercase"
              >
                Reject All
              </Button>
              <Button
                onClick={handleAcceptAll}
                className="bg-[#FFD000] text-[#002244] hover:bg-[#004999] hover:text-white font-black uppercase"
              >
                Accept All
              </Button>
            </div>
          </div>
        ) : (
          // Preferences Panel
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Cookie className="h-6 w-6 text-[#FFD000]" />
                <h3 className="text-lg font-black text-white uppercase fonzo-font">
                  Manage Cookie Preferences
                </h3>
              </div>
              <Button
                onClick={() => setShowPreferences(false)}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="space-y-4 mb-6">
              {/* Essential Cookies - Always On */}
              <div className="bg-white rounded-lg p-4 border-2 border-[#002244]">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className="font-black text-[#002244] mb-1">Essential Cookies</h4>
                    <p className="text-sm text-[#002244] font-medium">
                      Required for the website to function properly. These cannot be disabled.
                    </p>
                  </div>
                  <div className="bg-[#002244] text-white px-3 py-1 rounded-full font-black text-sm">
                    Always On
                  </div>
                </div>
              </div>

              {/* Analytics Cookies */}
              <div className="bg-white rounded-lg p-4 border-2 border-[#002244]">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-black text-[#002244] mb-1">Analytics Cookies</h4>
                    <p className="text-sm text-[#002244] font-medium">
                      Help us understand how visitors interact with our website by collecting and reporting information anonymously.
                    </p>
                  </div>
                  <button
                    onClick={() => setPreferences({ ...preferences, analytics: !preferences.analytics })}
                    className={`ml-4 w-14 h-7 rounded-full relative transition-colors ${preferences.analytics ? 'bg-[#0066CC]' : 'bg-gray-300'
                      }`}
                  >
                    <div
                      className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform ${preferences.analytics ? 'translate-x-7' : 'translate-x-0'
                        }`}
                    />
                  </button>
                </div>
              </div>

              {/* Marketing Cookies */}
              <div className="bg-white rounded-lg p-4 border-2 border-[#002244]">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-black text-[#002244] mb-1">Marketing Cookies</h4>
                    <p className="text-sm text-[#002244] font-medium">
                      Used to track visitors across websites to display relevant advertisements and measure campaign effectiveness.
                    </p>
                  </div>
                  <button
                    onClick={() => setPreferences({ ...preferences, marketing: !preferences.marketing })}
                    className={`ml-4 w-14 h-7 rounded-full relative transition-colors ${preferences.marketing ? 'bg-[#0066CC]' : 'bg-gray-300'
                      }`}
                  >
                    <div
                      className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full transition-transform ${preferences.marketing ? 'translate-x-7' : 'translate-x-0'
                        }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-end">
              <Link href={`${basePath}/cookies`} className="text-white underline font-medium hover:text-[#FFD000] text-sm">
                View Cookie Policy
              </Link>
              <Button
                onClick={handleSavePreferences}
                className="bg-[#FFD000] text-[#002244] hover:bg-[#004999] hover:text-white font-black uppercase"
              >
                Save Preferences
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
