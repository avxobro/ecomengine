export default function Home() {
  // This page is shown for unknown domains (localhost, etc.)
  // Known domains are rewritten in middleware to their store pages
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
