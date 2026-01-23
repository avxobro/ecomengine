import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Package, TrendingUp, Clock, Shield } from 'lucide-react';

export default function WholesalePage() {
  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-gray-900">
            Wholesale Portal
          </div>
          <Link href="/wholesale/login">
            <Button className="bg-black hover:bg-gray-800 text-white font-bold">
              Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <div className="relative h-screen min-h-[600px] w-full overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/images/content/pexels-tiger-lily-4487365.jpg"
            alt="Wholesale distribution"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>

        {/* Content */}
        <div className="relative h-full container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center text-center">
          <div className="max-w-4xl">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-tight drop-shadow-lg">
              Partner With Us for Wholesale Excellence
            </h1>
            <p className="mt-6 text-xl text-gray-200 max-w-2xl mx-auto drop-shadow-md">
              Access exclusive wholesale pricing and grow your business with our premium product range
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/wholesale/login">
                <button className="inline-flex items-center justify-center rounded-full bg-white px-8 py-3 text-base font-bold text-black hover:bg-gray-100 transition-colors shadow-lg">
                  Login to Portal
                </button>
              </Link>
              <Link href="#benefits">
                <button className="inline-flex items-center justify-center rounded-full bg-transparent border-2 border-white px-8 py-3 text-base font-bold text-white hover:bg-white/10 transition-colors shadow-lg">
                  Learn More
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Partner With Us?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Join hundreds of businesses already benefiting from our wholesale program
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Competitive Pricing</h3>
              <p className="text-gray-600">
                Access wholesale rates designed for your business growth and profitability
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Bulk Orders</h3>
              <p className="text-gray-600">
                Order in volume with flexible minimum order quantities to suit your needs
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Fast Delivery</h3>
              <p className="text-gray-600">
                Quick turnaround times to keep your shelves stocked and customers happy
              </p>
            </div>

            <div className="text-center p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-900">Dedicated Support</h3>
              <p className="text-gray-600">
                Personal account manager for all your wholesale needs and queries
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Already have an account? Login to access your wholesale portal and start ordering today
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/wholesale/login">
                <button className="inline-flex items-center justify-center rounded-full bg-black px-8 py-3 text-base font-bold text-white hover:bg-gray-800 transition-colors shadow-lg">
                  Login to Portal
                </button>
              </Link>
              <Link href="/">
                <button className="inline-flex items-center justify-center rounded-full bg-white border-2 border-black px-8 py-3 text-base font-bold text-black hover:bg-gray-50 transition-colors shadow-lg">
                  Contact Sales
                </button>
              </Link>
            </div>
            <p className="mt-8 text-sm text-gray-500">
              Need wholesale access? Contact our sales team to set up your account.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-600">
            <p>&copy; {new Date().getFullYear()} Wholesale Portal. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
