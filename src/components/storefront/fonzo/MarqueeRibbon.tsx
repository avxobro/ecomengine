'use client';

export default function MarqueeRibbon() {
  const items = [
    { text: 'Free Delivery', icon: '🚚' },
    { text: 'Sugar-Free', icon: '🍃' },
    { text: 'Natural Flavours', icon: '🍓' },
    { text: 'Prebiotic Power', icon: '⚡' },
    { text: '100% Recyclable', icon: '♻️' },
    { text: '5 Star Reviews', icon: '⭐' },
    { text: 'UK Wide Delivery', icon: '⚡' },
    { text: 'Wholesale Options', icon: '📦' },
  ];

  // Duplicate items to ensure seamless infinite scroll
  const duplicatedItems = [...items, ...items, ...items, ...items, ...items, ...items];

  return (
    <div className="bg-[#FFD000] py-4 overflow-hidden relative w-full group border-b border-[#1a1a2e]/10">
      <div className="flex whitespace-nowrap animate-[marquee_20s_linear_infinite] md:animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused]">
        {duplicatedItems.map((item, index) => (
          <div key={`${item.text}-${index}`} className="inline-flex items-center mx-6 md:mx-16 flex-shrink-0">
            <span className="text-sm md:text-base font-black uppercase tracking-[0.2em] fonzo-font text-[#1a1a2e]">
              {item.text}
            </span>
            <span className="ml-6 text-xl filter drop-shadow-lg">{item.icon}</span>
          </div>
        ))}
      </div>

      {/* Subtle Overlay Gradients for depth */}
      <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#FFD000] to-transparent pointer-events-none z-10"></div>
      <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#FFD000] to-transparent pointer-events-none z-10"></div>
    </div>
  );
}
