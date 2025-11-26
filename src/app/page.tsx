import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

export default async function Home() {
  const headersList = await headers();
  const host = headersList.get('host') || '';

  // Domain-specific redirects
  if (host.includes('drinkbubblo.com')) {
    redirect('/bubblo');
  } else if (host.includes('drinkfonzo.com')) {
    redirect('/fonzo');
  }

  // Default "Coming Soon" page for unknown domains
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">Coming Soon</h1>
        <p className="text-xl text-gray-300">
          Multi-Storefront UK Ecommerce Platform
        </p>
      </div>
    </div>
  );
}
