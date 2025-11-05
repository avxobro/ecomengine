import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';

export default async function CustomerDashboard() {
  const token = await getCustomerCookie();
  
  if (!token) {
    redirect('/account/login');
  }

  const customerAuth = await verifyToken(token);
  
  if (!customerAuth) {
    redirect('/account/login');
  }

  const result = await pool.query(
    'SELECT id, email, name, phone, created_at FROM customers WHERE id = $1',
    [customerAuth.id]
  );

  const customer = result.rows[0];

  if (!customer) {
    redirect('/account/login');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
          <p className="text-gray-600 mt-2">Welcome back, {customer.name}</p>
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
            <p className="text-gray-600">No orders yet</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Wishlist</h2>
            <p className="text-gray-600">No items in wishlist</p>
          </div>
        </div>

        <div className="mt-6 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order History</h2>
          <p className="text-gray-600">You haven't placed any orders yet</p>
        </div>
      </div>
    </div>
  );
}

