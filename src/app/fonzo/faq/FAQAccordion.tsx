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
    <div className="space-y-4">
      {questions.map((faq, index) => (
        <div
          key={index}
          className={`group bg-[#F0F2F5] rounded-[32px] border transition-all duration-300 overflow-hidden ${openIndex === index ? 'border-[#0066CC]/50 shadow-md' : 'border-gray-200 hover:border-gray-300'
            }`}
        >
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="w-full px-8 py-6 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-4">
              <span className={`font-black text-xl uppercase transition-colors ${openIndex === index ? 'text-[#1a1a2e]' : 'text-gray-600'
                }`}>
                {faq.question}
              </span>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${openIndex === index ? 'bg-[#0066CC] text-white rotate-180' : 'bg-white text-gray-400 group-hover:bg-gray-200'
              }`}>
              <ChevronDown className="h-6 w-6" strokeWidth={3} />
            </div>
          </button>

          <div
            className={`transition-all duration-300 ease-in-out ${openIndex === index ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
              }`}
          >
            <div className="px-8 pb-8 pt-2">
              <div className="h-px w-full bg-gray-200 mb-6"></div>
              <p className="text-lg text-gray-500 leading-relaxed font-bold">
                {faq.answer}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
