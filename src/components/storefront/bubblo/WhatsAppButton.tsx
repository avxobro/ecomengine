'use client';

import Image from 'next/image';

export default function WhatsAppButton() {
  const whatsappNumber = '+441234567890';
  const whatsappLink = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=Hi%20Bubblo!%20I%20have%20a%20question%20about%20your%20products`;

  return (
    <a
      href={whatsappLink}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 bg-[#25D366] hover:bg-[#128C7E] rounded-full p-3 sm:p-4 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 group"
      title="Chat with us on WhatsApp"
      style={{ maxWidth: 'calc(100vw - 2rem)' }}
    >
      <Image
        src="/images/content/whatsapp.png"
        alt="WhatsApp"
        width={48}
        height={48}
        className="w-10 h-10 sm:w-12 sm:h-12"
      />
      
      {/* Pulse animation ring */}
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-75"></span>
      
      {/* Tooltip - hidden on mobile */}
      <span className="hidden sm:block absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-[#0F140A] text-white px-4 py-2 rounded-lg font-bold text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-xl font-alan pointer-events-none">
        Chat with us! 💬
      </span>
    </a>
  );
}

