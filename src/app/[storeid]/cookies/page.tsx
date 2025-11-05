import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

interface CookiesPageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: CookiesPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Cookie Policy | ${storeName}`,
    description: `Cookie Policy for ${storeName}`,
  };
}

export default async function CookiesPage({ params }: CookiesPageProps) {
  const { storeid } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  return (
    <div className="bg-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href={`/${store.slug}`} className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to {store.name}
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-8">Cookie Policy</h1>

        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">What Are Cookies?</h2>
            <p className="text-gray-700 leading-relaxed">
              Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience by remembering your preferences and understanding how you use our site.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">How We Use Cookies</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              {store.name} uses cookies for the following purposes:
            </p>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-6">Essential Cookies</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              These cookies are necessary for the website to function properly:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li><strong>Authentication:</strong> Keep you logged in to your account (admin-token, customer-token)</li>
              <li><strong>Shopping Cart:</strong> Remember items in your basket</li>
              <li><strong>Security:</strong> Protect against fraud and unauthorized access</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-6">Functional Cookies</h3>
            <p className="text-gray-700 leading-relaxed mb-4">
              These cookies enhance functionality and personalization:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Remember your preferences and settings</li>
              <li>Store your delivery address for faster checkout</li>
              <li>Maintain wishlist items</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-6">Analytics Cookies</h3>
            <p className="text-gray-700 leading-relaxed">
              We use analytics cookies to understand how visitors interact with our website, helping us improve user experience. These cookies collect anonymous information about page visits, time spent, and navigation patterns.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Third-Party Cookies</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We use trusted third-party services that may set cookies:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li><strong>Stripe:</strong> For secure payment processing</li>
              <li><strong>Cloudflare:</strong> For content delivery and security</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Managing Cookies</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              You can control and manage cookies in several ways:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Most browsers allow you to refuse cookies through settings</li>
              <li>You can delete cookies that have already been set</li>
              <li>Note: Disabling essential cookies may affect website functionality</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Changes to This Policy</h2>
            <p className="text-gray-700 leading-relaxed">
              We may update this Cookie Policy from time to time. Any changes will be posted on this page with an updated revision date.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have questions about our use of cookies, please contact us at:{' '}
              <a href={`mailto:privacy@${store.domain || store.slug + '.com'}`} className="text-blue-600 hover:underline">
                privacy@{store.domain || store.slug + '.com'}
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

