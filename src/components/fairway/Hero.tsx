import Image from 'next/image';

export default function Hero() {
    return (
        <div className="relative h-screen min-h-[600px] w-full overflow-hidden">
            {/* Background Image */}
            <div className="absolute inset-0">
                <Image
                    src="/images/content/pexels-tiger-lily-4487365.jpg"
                    alt="Distribution warehouse"
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0 bg-black/40" /> {/* Overlay for text readability */}
            </div>

            {/* Content */}
            <div className="relative h-full container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center text-center">
                <div className="max-w-4xl">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-tight drop-shadow-lg">
                        Distributors to Independent Stores across the North West, North East & Yorkshire
                    </h1>
                    <p className="mt-6 text-xl text-gray-200 max-w-2xl mx-auto drop-shadow-md">
                        Connecting premium brands with local retailers through reliable and efficient logistics.
                    </p>
                    <div className="mt-10">
                        <a
                            href="#contact"
                            className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-base font-bold text-black hover:bg-gray-100 transition-colors shadow-lg"
                        >
                            Partner With Us
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
