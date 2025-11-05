'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQ {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  questions: FAQ[];
}

export default function FAQAccordion({ questions }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      {questions.map((faq, index) => (
        <div key={index} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
          >
            <span className="font-semibold text-gray-900">{faq.question}</span>
            <ChevronDown 
              className={`h-5 w-5 text-gray-500 transition-transform ${
                openIndex === index ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openIndex === index && (
            <div className="px-6 pb-4 pt-2 text-gray-700 leading-relaxed border-t border-gray-100">
              {faq.answer}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

