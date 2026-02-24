import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import FAQAccordion from './FAQAccordion';
import { ArrowRight, HelpCircle } from 'lucide-react';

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
          answer: 'Standard delivery is £4.00 (2-3 business days) and Express delivery is £5.00 (next business day). We offer FREE standard delivery on orders over £40.'
        },
        {
          question: 'Where do you deliver?',
          answer: 'We deliver to all UK mainland addresses. Highlands and Islands may have extended delivery times.'
        },
        {
          question: 'How can I track my order?',
          answer: 'Once your order ships, you\'ll receive a tracking number via email. You can also track your order via the carrier link in your confirmation.'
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
          question: 'When will I receive my refund?',
          answer: 'Refunds are processed within 14 days of receiving your return. It usually takes 5-10 business days to appear in your account.'
        }
      ]
    },
    {
      category: 'Account & Privacy',
      questions: [
        {
          question: 'Do I need an account to shop?',
          answer: 'Yes, you need to create an account to place orders. This allows you to track orders and save your details for faster checkout.'
        },
        {
          question: 'How do I reset my password?',
          answer: 'Click "Forgot Password" on the login page and follow the instructions. You\'ll receive a reset link via email.'
        }
      ]
    },
    {
      category: 'Products',
      questions: [
        {
          question: 'Suitable for vegetarians/vegans?',
          answer: 'Yes! All Bubblo products are 100% vegan-friendly and made from plant-based ingredients.'
        },
        {
          question: 'Do you have wholesale pricing?',
          answer: 'Yes, we offer wholesale rates for businesses. Please head to our Wholesale page or contact us for more info.'
        }
      ]
    }
  ];

  return (
    <div className="bg-[#000000] min-h-screen text-white overflow-x-hidden font-alan">
      {/* Hero Section */}
      <div className="relative pt-48 pb-24 md:pt-56 md:pb-32 overflow-hidden bg-[#000000]">
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#FF4A5D]/5 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#93D1FD]/5 rounded-full blur-[120px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 text-center relative z-10">
          <span className="text-[#93D1FD] font-black uppercase tracking-[0.4em] text-sm mb-6 block">Support</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none bubblo-heading uppercase italic">
            F.A.<span className="text-[#FF4A5D]">Q.s</span>
          </h1>
          <p className="text-white/40 text-xl font-black tracking-widest uppercase italic max-w-2xl mx-auto">
            Find answers to common questions 🤔
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-20 relative z-10">
        <div className="space-y-20 md:space-y-32">
          {faqs.map((category, idx) => (
            <section key={idx}>
              <div className="flex items-center gap-4 mb-10">
                <h2 className="text-3xl md:text-5xl font-black text-white uppercase italic bubblo-heading">{category.category}</h2>
                <div className="flex-1 h-px bg-white/10"></div>
              </div>
              <FAQAccordion questions={category.questions} />
            </section>
          ))}
        </div>

        {/* Still Need Help */}
        <div className="mt-40 text-center">
          <div className="bg-[#1a1f14] border border-white/5 rounded-[60px] p-12 md:p-20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 text-9xl leading-none opacity-[0.03] font-black italic select-none">?</div>
            <div className="relative z-10">
              <div className="bg-[#000000] w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-10 shadow-3xl">
                <HelpCircle className="h-10 w-10 text-[#93D1FD]" strokeWidth={3} />
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white mb-8 uppercase italic bubblo-heading leading-tight">Still Got <br />Questions?</h2>
              <p className="text-xl text-white/40 font-bold italic uppercase tracking-widest mb-12">We're here to help you glow.</p>

              <Link
                href="/bubblo/contact"
                className="inline-flex bg-[#FF4A5D] text-white hover:bg-[#93D1FD] hover:text-black px-16 py-7 rounded-full font-black text-2xl transition-all shadow-3xl items-center justify-center gap-6 group active:scale-95 uppercase italic"
              >
                Contact Support
                <ArrowRight className="h-8 w-8 group-hover:translate-x-2 transition-transform" strokeWidth={4} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
