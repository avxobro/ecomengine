import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import FAQAccordion from './FAQAccordion';

export async function generateMetadata() {
  const result = await pool.query(
    'SELECT name FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
  );

  const storeName = result.rows[0]?.name || 'Bubblo';

  return {
    title: `FAQs | ${storeName}`,
    description: `Frequently Asked Questions about ${storeName}`,
  };
}

export default async function FAQPage() {
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    ['bubblo']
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
          answer: 'Standard delivery is £4.00 (1-2 business days) and Express delivery is £5.00 (next day). We offer FREE standard delivery on orders over £30.'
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
    <div className="bg-white font-alan">
      {/* Hero Section */}
      <div className="relative bg-[#E8E6FF] pt-16 pb-28 text-center overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <h1 className="text-5xl md:text-6xl font-black text-[#0F140A] mb-4 uppercase bubblo-heading">FAQs</h1>
          <p className="text-xl text-[#0F140A] font-bold">Find answers to common questions 🤔</p>
        </div>
        
        {/* Decorative wave at bottom */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0V120Z" fill="white"/>
          </svg>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="space-y-10">
          {faqs.map((category, idx) => (
            <section key={idx} className="bg-white rounded-2xl shadow-lg p-8 border-2 border-[#FFFFFF]">
              <h2 className="text-3xl font-black text-[#0F140A] mb-6 uppercase bubblo-heading">{category.category}</h2>
              <FAQAccordion questions={category.questions} />
            </section>
          ))}
        </div>

        {/* Still Have Questions */}
        <div className="mt-12 bg-[#FF4A5D] p-10 rounded-2xl shadow-xl text-center">
          <h2 className="text-4xl font-black text-white mb-4 uppercase bubblo-heading">Still Have Questions?</h2>
          <p className="text-xl text-white mb-8 font-bold">
            Can't find the answer you're looking for? Our customer service team is here to help! 💬
          </p>
          <Link href={`/${store.slug}/contact`} className="bg-[#FFEE3E] hover:bg-white text-[#0F140A] px-10 py-4 rounded-full font-black text-xl transition-all shadow-lg hover:shadow-xl uppercase inline-block">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}

