import { getCustomerCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import pool from '@/lib/db';
import { Package, ShoppingCart, FileText, TrendingUp, User } from 'lucide-react';

export default async function WholesaleDashboardPage() {
  const token = await getCustomerCookie();
  const payload = await verifyToken(token!);

  // Get customer stats - only orders with wholesale products
  const ordersResult = await pool.query(
    `SELECT COUNT(DISTINCT o.id) as count, COALESCE(SUM(o.total_amount), 0) as total 
     FROM orders o
     INNER JOIN order_items oi ON o.id = oi.order_id
     INNER JOIN products p ON oi.product_id = p.id
     WHERE o.customer_id = $1 AND p.is_wholesale = true`,
    [payload!.id]
  );

  // Get count of available wholesale products
  const productsResult = await pool.query(
    'SELECT COUNT(*) as count FROM products WHERE is_wholesale = true'
  );

  const stats = ordersResult.rows[0];
  const productsCount = productsResult.rows[0].count;
  const customerName = (payload as any).name || 'Customer';

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {customerName}!</h1>
        <p className="text-gray-600 mt-2">Here's an overview of your wholesale account</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Wholesale Orders</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{stats.count}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                £{parseFloat(stats.total).toFixed(2)}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Products Available</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{productsCount}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-lg">
              <Package className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Invoices</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/wholesale/products"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <Package className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-gray-900">Browse Products</p>
              <p className="text-sm text-gray-600">View wholesale catalog</p>
            </div>
          </a>

          <a
            href="/wholesale/orders"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <ShoppingCart className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-gray-900">View Orders</p>
              <p className="text-sm text-gray-600">Track your orders</p>
            </div>
          </a>

          <a
            href="/wholesale/account"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <User className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-gray-900">Account Settings</p>
              <p className="text-sm text-gray-600">Manage your profile</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
