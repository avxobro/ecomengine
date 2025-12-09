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
      <div className="bg-[#FFEE3E] py-16 text-center text-[#0F140A]">
        <div className="max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-6xl font-black mb-4 uppercase font-zalando">Cookie Policy 🍪</h1>
          <p className="text-xl md:text-2xl font-bold">
            The lowdown on cookies (not the tasty kind!)
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="space-y-8">
          <div className="bg-[#8BD2FC] rounded-2xl p-6 text-center">
            <p className="text-lg text-[#0F140A] font-bold">
              Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#8BD2FC] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">What Are Cookies?</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our site.
            </p>
          </section>

          <section className="bg-[#FF4A5D] rounded-2xl p-8 shadow-lg text-white">
            <h2 className="text-3xl font-black mb-6 uppercase font-zalando">How We Use Cookies</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold">
              {store.name} uses cookies for the following purposes:
            </p>
            
            <div className="space-y-6">
              <div className="bg-white rounded-xl p-6 text-[#0F140A]">
                <h3 className="text-2xl font-black mb-3 uppercase font-zalando">Essential Cookies 🔐</h3>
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
                <h3 className="text-2xl font-black mb-3 uppercase font-zalando">Functional Cookies ⚙️</h3>
                <p className="text-base leading-relaxed mb-4 font-bold">
                  These cookies enhance functionality and personalization:
                </p>
                <ul className="space-y-2 text-base font-bold">
                  <li className="flex items-start gap-2">
                    <span className="text-[#8BD2FC] text-xl">→</span>
                    <span>Remember your preferences and settings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#8BD2FC] text-xl">→</span>
                    <span>Store your delivery address for faster checkout</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-[#8BD2FC] text-xl">→</span>
                    <span>Maintain wishlist items</span>
                  </li>
                </ul>
              </div>

              <div className="bg-white rounded-xl p-6 text-[#0F140A]">
                <h3 className="text-2xl font-black mb-3 uppercase font-zalando">Analytics Cookies 📊</h3>
                <p className="text-base leading-relaxed font-bold">
                  We use analytics cookies to understand how visitors interact with our website, helping us improve user experience. These cookies collect anonymous information about page visits, time spent, and navigation patterns.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-[#FFEE3E] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Third-Party Cookies</h2>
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

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FF4A5D] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Managing Cookies</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed mb-4 font-bold">
              You can control and manage cookies in several ways:
            </p>
            <ul className="space-y-3 text-lg text-[#0F140A] font-bold">
              <li className="flex items-start gap-3">
                <span className="text-[#8BD2FC] text-2xl font-black">→</span>
                <span>Most browsers allow you to refuse cookies through settings</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#8BD2FC] text-2xl font-black">→</span>
                <span>You can delete cookies that have already been set</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-[#8BD2FC] text-2xl font-black">→</span>
                <span>Note: Disabling essential cookies may affect website functionality</span>
              </li>
            </ul>
          </section>

          <section className="bg-[#8BD2FC] rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Changes to This Policy</h2>
            <p className="text-lg text-[#0F140A] leading-relaxed font-bold">
              We may update this Cookie Policy from time to time. Any changes will be posted on this page with an updated revision date.
            </p>
          </section>

          <section className="bg-white rounded-2xl p-8 border-4 border-[#FF4A5D] shadow-lg">
            <h2 className="text-3xl font-black text-[#0F140A] mb-4 uppercase font-zalando">Company Information 🏢</h2>
            <div className="text-lg text-[#0F140A] leading-relaxed font-bold space-y-2">
              <p><strong>Fairway Distribution Ltd</strong></p>
              <p>Company number: 12957989</p>
              <p>Registered Address: 26 Chorley New Road, Bolton, United Kingdom, BL1 4AP</p>
            </div>
          </section>

          <section className="bg-[#FF4A5D] rounded-2xl p-8 shadow-lg text-white text-center">
            <h2 className="text-3xl font-black mb-4 uppercase font-zalando">Got Questions?</h2>
            <p className="text-lg leading-relaxed mb-6 font-bold">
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

