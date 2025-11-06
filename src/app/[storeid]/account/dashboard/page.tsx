import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import { Store } from '@/lib/types';
import LogoutButton from './LogoutButton';

interface CustomerDashboardProps {
  params: Promise<{ storeid: string }>;
}

export default async function CustomerDashboard({ params }: CustomerDashboardProps) {
  const { storeid } = await params;

  // Verify store exists
  const storeResult = await pool.query(
    'SELECT * FROM stores WHERE slug = $1 AND is_active = true',
    [storeid]
  );

  if (storeResult.rows.length === 0) {
    notFound();
  }

  const store: Store = storeResult.rows[0];

  const token = await getCustomerCookie();
  
  if (!token) {
    redirect(`/${storeid}/account/login`);
  }

  const customerAuth = await verifyToken(token);
  
  if (!customerAuth) {
    redirect(`/${storeid}/account/login`);
  }

  const result = await pool.query(
    'SELECT id, email, name, phone, created_at FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = result.rows[0];

  if (!customer) {
    redirect(`/${storeid}/account/login`);
  }

  // Get customer's orders from this store
  const ordersResult = await pool.query(
    `SELECT * FROM orders 
     WHERE customer_id = $1 AND store_id = $2 
     ORDER BY created_at DESC 
     LIMIT 5`,
    [customer.id, store.id]
  );

  const orders = ordersResult.rows;

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
            <p className="text-gray-600 mt-2">Welcome back, {customer.name}</p>
          </div>
          <LogoutButton storeSlug={store.slug} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Details</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="text-gray-900">{customer.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-gray-900">{customer.email}</p>
              </div>
              {customer.phone && (
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="text-gray-900">{customer.phone}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="text-gray-900">
                  {new Date(customer.created_at).toLocaleDateString('en-GB')}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Orders</h2>
            {orders.length === 0 ? (
              <p className="text-gray-600">No orders yet from {store.name}</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order: any) => (
                  <div key={order.id} className="border-b pb-2">
                    <p className="text-sm font-medium">{order.order_number}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('en-GB')} • £{parseFloat(order.total_amount).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <Link href={`/${storeid}`}>
                <button className="w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded transition-colors">
                  Continue Shopping
                </button>
              </Link>
              <Link href={`/${storeid}/account/wishlist`}>
                <button className="w-full text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded transition-colors">
                  Wishlist
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

