import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `Cookie Policy | ${storeName}`,
    description: `Cookie Policy for ${storeName}`,
  };
}

export default async function CookiesPage() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-white font-alan">
      {/* Hero Section */}
      <div className="relative bg-[#E8E6FF] py-16 pb-24 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h1 className="text-5xl md:text-6xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">Cookie Policy 🍪</h1>
          <p className="text-xl md:text-2xl font-bold text-[#0F140A]">
            The lowdown on cookies (not the tasty kind!)
          </p>
        </div>
        
        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white"/>
          </svg>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-8">
          <div className="bg-[#FFFFFF] rounded-2xl p-6 text-center">
            <p className="text-lg text-[#0F140A] font-bold">
              Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">What Are Cookies?</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our site.
            </p>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black mb-6 uppercase bubblo-heading text-[#0F140A]">How We Use Cookies</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold text-[#0F140A]">
              {store.name} uses cookies for the following purposes:
            </p>
            
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 text-[#0F140A]">
                <h3 className="text-2xl font-black mb-3 uppercase bubblo-heading">Essential Cookies 🔐</h3>
                <p className="text-base leading-relaxed mb-4 font-bold">
                  These cookies are necessary for the website to function properly:
                </p>
                <ul className="space-y-2 text-base font-bold">
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF4A5D] text-xl">→</span>
                    <span><strong>Authentication:</strong> Keep you logged in to your account</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF4A5D] text-xl">→</span>
                    <span><strong>Shopping Cart:</strong> Remember items in your basket</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FF4A5D] text-xl">→</span>
                    <span><strong>Security:</strong> Protect against fraud and unauthorized access</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-xl p-6 text-[#0F140A]">
                <h3 className="text-2xl font-black mb-3 uppercase bubblo-heading">Functional Cookies ⚙️</h3>
                <p className="text-base leading-relaxed mb-4 font-bold">
                  These cookies enhance functionality and personalization:
                </p>
                <ul className="space-y-2 text-base font-bold">
                  <li className="flex items-start gap-2">
                    <span className="text-[#FFFFFF] text-xl">→</span>
                    <span>Remember your preferences and settings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FFFFFF] text-xl">→</span>
                    <span>Store your delivery address for faster checkout</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#FFFFFF] text-xl">→</span>
                    <span>Maintain wishlist items</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-xl p-6 text-[#0F140A]">
                <h3 className="text-2xl font-black mb-3 uppercase bubblo-heading">Analytics Cookies 📊</h3>
                <p className="text-base leading-relaxed font-bold">
                  We use analytics cookies to understand how visitors interact with our website, helping us improve user experience. These cookies collect anonymous information about page visits, time spent, and navigation patterns.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[#fefefe] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Third-Party Cookies</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              We use trusted third-party services that may set cookies:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span><strong>Stripe:</strong> For secure payment processing</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FF4A5D] text-2xl font-black">→</span>
                <span><strong>Cloudflare:</strong> For content delivery and security</span>
              </li>
            </ul>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Managing Cookies</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              You can control and manage cookies in several ways:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#FFFFFF] text-2xl font-black">→</span>
                <span>Most browsers allow you to refuse cookies through settings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FFFFFF] text-2xl font-black">→</span>
                <span>You can delete cookies that have already been set</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#FFFFFF] text-2xl font-black">→</span>
                <span>Note: Disabling essential cookies may affect website functionality</span>
              </li>
            </ul>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Changes to This Policy</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We may update this Cookie Policy from time to time. Any changes will be posted on this page with an updated revision date.
            </p>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FFFFFF] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">Company Information 🏢</h2>
            <div className="text-lg text-[#0F140A] leading-relaxed font-bold space-y-2">
              <p><strong>Fairway Distribution Ltd</strong></p>
              <p>Company number: 12957989</p>
              <p>Registered Address: 26 Chorley New Road, Bolton, United Kingdom, BL1 4AP</p>
            </div>
          </section>

          <section className="bg-[#FFFFFF] rounded-2xl p-8 shadow-lg text-center">
            <h2 className="text-3xl font-black mb-4 uppercase bubblo-heading text-[#0F140A]">Got Questions?</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold text-[#0F140A]">
              If you have questions about our use of cookies, hit us up at:
            </p>
            <a 
              href={`mailto:hello@drinkbubblo.com`} 
              className="inline-block bg-white text-[#FF4A5D] hover:bg-[#FFEE3E] hover:text-[#0F140A] font-black text-xl px-8 py-4 rounded-full transition-all shadow-xl hover:shadow-2xl uppercase"
            >
              hello@drinkbubblo.com
            </a>
          </section>
        </div>
      </div>
    </div>
  );
}

