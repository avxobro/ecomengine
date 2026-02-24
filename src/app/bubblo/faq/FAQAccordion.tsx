'use client';

import { useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';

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
          className={`group bg-[#1a1f14] rounded-[32px] border transition-all duration-300 overflow-hidden ${openIndex === index ? 'border-[#FF4A5D]/50 shadow-[0_0_30px_rgba(255,74,93,0.1)]' : 'border-white/5 hover:border-white/10'
            }`}
        >
          <button
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
            className="w-full px-8 py-6 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-4">
              {openIndex === index && <Sparkles className="h-5 w-5 text-[#FF4A5D] animate-pulse" />}
              <span className={`font-black text-xl uppercase italic transition-colors ${openIndex === index ? 'text-white' : 'text-white/60'
                }`}>
                {faq.question}
              </span>
            </div>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${openIndex === index ? 'bg-[#FF4A5D] text-white rotate-180' : 'bg-white/5 text-white/40 group-hover:bg-white/10'
              }`}>
              <ChevronDown className="h-6 w-6" strokeWidth={3} />
            </div>
          </button>

          <div
            className={`transition-all duration-300 ease-in-out ${openIndex === index ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
              }`}
          >
            <div className="px-8 pb-8 pt-2">
              <div className="h-px w-full bg-white/5 mb-6"></div>
              <p className="text-lg text-white/40 leading-relaxed font-bold italic">
                {faq.answer}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
