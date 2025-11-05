import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';

interface TermsOfServicePageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: TermsOfServicePageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `Terms of Service | ${storeName}`,
    description: `Terms of Service for ${storeName}`,
  };
}

export default async function TermsOfServicePage({ params }: TermsOfServicePageProps) {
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

        <h1 className="text-4xl font-bold text-gray-900 mb-8">Terms of Service</h1>

        <div className="prose prose-lg max-w-none">
          <p className="text-gray-600 mb-6">
            Last updated: {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Use of Service</h2>
            <p className="text-gray-700 leading-relaxed">
              You must be at least 18 years old to use this service. By using {store.name}, you represent that you are of legal age to form a binding contract and meet all eligibility requirements.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Account Registration</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              When you create an account with us, you must:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Provide accurate and complete information</li>
              <li>Maintain the security of your password</li>
              <li>Accept responsibility for all activities under your account</li>
              <li>Notify us immediately of any unauthorized access</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Intellectual Property</h2>
            <p className="text-gray-700 leading-relaxed">
              All content on this website, including text, graphics, logos, images, and software, is the property of {store.name} or its content suppliers and is protected by UK and international copyright laws. You may not reproduce, distribute, or create derivative works without our express written permission.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Prohibited Activities</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              You agree not to:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Use the service for any illegal purpose</li>
              <li>Attempt to interfere with the proper functioning of the website</li>
              <li>Engage in any automated use of the system</li>
              <li>Impersonate any person or entity</li>
              <li>Upload viruses or malicious code</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Product Information</h2>
            <p className="text-gray-700 leading-relaxed">
              We strive to provide accurate product descriptions and images. However, we do not warrant that product descriptions, pricing, or other content is accurate, complete, reliable, current, or error-free.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Disclaimers</h2>
            <p className="text-gray-700 leading-relaxed">
              The service is provided "as is" and "as available" without any warranties of any kind, either express or implied. We do not guarantee uninterrupted, timely, secure, or error-free service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Modifications</h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to modify or discontinue the service at any time without notice. We may also revise these Terms of Service at any time. Continued use of the service constitutes acceptance of revised terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              For questions about these Terms of Service, please contact us at:{' '}
              <a href={`mailto:info@${store.domain || store.slug + '.com'}`} className="text-blue-600 hover:underline">
                info@{store.domain || store.slug + '.com'}
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

