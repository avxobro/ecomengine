import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import FAQAccordion from './FAQAccordion';

interface FAQPageProps {
  params: Promise<{ storeid: string }>;
}

export async function generateMetadata({ params }: FAQPageProps) {
  const { storeid } = await params;
  
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  const storeName = result.rows[0]?.name || 'Store';

  return {
    title: `FAQs | ${storeName}`,
    description: `Frequently Asked Questions about ${storeName}`,
  };
}

export default async function FAQPage({ params }: FAQPageProps) {
  const { storeid } = await params;

  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  const faqs = [
    {
      category: 'Orders & Purchasing',
      questions: [
        {
          question: 'How do I place an order?',
          answer: 'Simply browse our products, add items to your cart, and proceed to checkout. You\'ll need to create an account or sign in to complete your purchase.'
        },
        {
          question: 'Can I modify or cancel my order?',
          answer: 'Orders can be modified or cancelled within 1 hour of placement. After that, the order enters processing and cannot be changed. Contact us immediately if you need to make changes.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept all major credit and debit cards through our secure Stripe payment gateway, including Visa, Mastercard, and American Express.'
        },
        {
          question: 'Is my payment information secure?',
          answer: 'Absolutely. We use Stripe for payment processing, which is PCI DSS compliant. We never store your full card details on our servers.'
        }
      ]
    },
    {
      category: 'Shipping & Delivery',
      questions: [
        {
          question: 'How much is shipping?',
          answer: 'Standard delivery is £4.99 (3-5 business days) and Express delivery is £9.99 (1-2 business days). We offer FREE standard delivery on orders over £30.'
        },
        {
          question: 'Where do you deliver?',
          answer: 'We deliver to all UK mainland addresses. Scottish Highlands and Islands may have additional charges and extended delivery times.'
        },
        {
          question: 'How can I track my order?',
          answer: 'Once your order ships, you\'ll receive a tracking number via email. You can also track your order by logging into your account and viewing your order history.'
        },
        {
          question: 'What if I\'m not home for delivery?',
          answer: 'Our courier will leave a card with instructions. You can arrange redelivery or collect from a local depot. Please ensure someone is available to receive the delivery.'
        }
      ]
    },
    {
      category: 'Returns & Refunds',
      questions: [
        {
          question: 'What is your return policy?',
          answer: 'You have 14 days from receipt to return any unopened products for a full refund. Products must be in original packaging and unused.'
        },
        {
          question: 'How do I return an item?',
          answer: 'Contact us at returns@' + (store.domain || store.slug + '.com') + ' with your order number. We\'ll provide a return label and instructions.'
        },
        {
          question: 'When will I receive my refund?',
          answer: 'Refunds are processed within 14 days of receiving your return. It may take 5-10 business days for the refund to appear in your account depending on your bank.'
        },
        {
          question: 'What if my item arrives damaged?',
          answer: 'Contact us immediately with photos of the damage. We\'ll arrange a replacement or full refund, including return shipping costs.'
        }
      ]
    },
    {
      category: 'Account & Privacy',
      questions: [
        {
          question: 'Do I need an account to shop?',
          answer: 'Yes, you need to create an account to place orders. This allows you to track orders, save addresses, and view your order history.'
        },
        {
          question: 'How do I reset my password?',
          answer: 'Click "Forgot Password" on the login page and follow the instructions. You\'ll receive a password reset link via email.'
        },
        {
          question: 'Is my personal information safe?',
          answer: 'Yes, we take data protection seriously. All information is encrypted and stored securely. See our Privacy Policy for details.'
        },
        {
          question: 'Can I delete my account?',
          answer: 'Yes, contact us and we\'ll delete your account and personal data in accordance with GDPR regulations.'
        }
      ]
    },
    {
      category: 'Products',
      questions: [
        {
          question: 'Are your products suitable for vegetarians/vegans?',
          answer: 'Please check individual product descriptions for dietary information. If you have specific requirements, contact us for clarification.'
        },
        {
          question: 'Do you have wholesale pricing?',
          answer: 'Yes, we offer wholesale rates for bulk orders. Please contact us for more information about our business accounts.'
        },
        {
          question: 'When will out-of-stock items be available?',
          answer: 'Stock levels are updated regularly. You can create an account and add items to your wishlist to be notified when they\'re back in stock.'
        }
      ]
    }
  ];

  return (
    <div className="bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href={`/${store.slug}`} className="text-blue-600 hover:underline mb-4 inline-block">
          ← Back to {store.name}
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h1>
        <p className="text-gray-600 mb-12">Find answers to common questions about shopping with us</p>

        <div className="space-y-8">
          {faqs.map((category, idx) => (
            <section key={idx}>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{category.category}</h2>
              <FAQAccordion questions={category.questions} />
            </section>
          ))}
        </div>

        {/* Still Have Questions */}
        <div className="mt-12 bg-blue-50 p-8 rounded-lg border-2 border-blue-200 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Still Have Questions?</h2>
          <p className="text-gray-700 mb-6">
            Can't find the answer you're looking for? Our customer service team is here to help.
          </p>
          <Link href={`/${store.slug}/contact`}>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              Contact Us
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

