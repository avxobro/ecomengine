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

  // Duplicate items for seamless infinite scroll (need at least 2 copies)
  const duplicatedItems = [...items, ...items];

  return (
    <div className="bg-[#0F140A] text-white py-2 overflow-hidden relative w-full">
      <div className="flex animate-marquee whitespace-nowrap">
        {duplicatedItems.map((item, index) => (
          <div key={`${item}-${index}`} className="inline-flex items-center mx-6 md:mx-8 flex-shrink-0">
            <span className="text-xs md:text-sm font-black uppercase tracking-wider">
              {item}
            </span>
            <span className="mx-6 md:mx-8 text-[#FFEE3E] text-lg">•</span>
          </div>
        ))}
      </div>
    </div>
  );
}

