'use client';

export default function MarqueeRibbon() {
  const items = [
    'Free Delivery',
    'Vegan Friendly',
    'Natural Sugar',
    'Prebiotic Power',
    '100% Recyclable',
    '5 Star Reviews',
    'UK Wide Delivery',
    'Wholesale Options',
  ];

  // Duplicate items 4 times to ensure seamless infinite scroll on all screen sizes
  const duplicatedItems = [...items, ...items, ...items, ...items];

  return (
    <div className="bg-[#0F140A] text-white py-3 overflow-hidden relative w-full group">
      <div className="flex whitespace-nowrap animate-[marquee_5s_linear_infinite] md:animate-[marquee_10s_linear_infinite] group-hover:[animation-play-state:paused]">
        {duplicatedItems.map((item, index) => (
          <div key={`${item}-${index}`} className="inline-flex items-center mx-6 md:mx-8 flex-shrink-0">
            <span className="text-xs md:text-sm font-black uppercase tracking-wider">
              {item}
            </span>
            <span className="mx-6 md:mx-8 text-[#FDBA27] text-lg">★</span>
          </div>
        ))}
      </div>
    </div>
  );
}

