import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import pool from '@/lib/db';
import Link from 'next/link';
import { Store, Package, ShoppingCart, Users, TrendingUp, DollarSign } from 'lucide-react';

export default async function AdminDashboard() {
  const token = await getAdminCookie();
  
  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);
  
  if (!admin) {
    redirect('/management/login');
  }

  // Fetch dashboard stats
  const storesResult = await pool.query('SELECT COUNT(*) as count FROM stores');
  const productsResult = await pool.query('SELECT COUNT(*) as count FROM products');
  const ordersResult = await pool.query('SELECT COUNT(*) as count FROM orders');
  const customersResult = await pool.query('SELECT COUNT(*) as count FROM customers');
  
  // Fetch total revenue
  const revenueResult = await pool.query(
    `SELECT SUM(total_amount) as total FROM orders WHERE status != 'cancelled'`
  );
  
  // Fetch pending orders count
  const pendingOrdersResult = await pool.query(
    `SELECT COUNT(*) as count FROM orders WHERE status = 'pending'`
  );

  // Fetch recent orders
  const recentOrdersResult = await pool.query(
    `SELECT o.*, s.name as store_name, c.name as customer_name, c.email as customer_email
     FROM orders o
     JOIN stores s ON o.store_id = s.id
     JOIN customers c ON o.customer_id = c.id
     ORDER BY o.created_at DESC
     LIMIT 10`
  );

  const stats = {
    stores: parseInt(storesResult.rows[0].count),
    products: parseInt(productsResult.rows[0].count),
    orders: parseInt(ordersResult.rows[0].count),
    customers: parseInt(customersResult.rows[0].count),
    revenue: parseFloat(revenueResult.rows[0].total || 0),
    pendingOrders: parseInt(pendingOrdersResult.rows[0].count),
  };

  const recentOrders = recentOrdersResult.rows;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {admin.email}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Revenue</h3>
              <p className="text-3xl font-bold text-green-600 mt-2">
                £{stats.revenue.toFixed(2)}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600">Pending Orders</h3>
              <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pendingOrders}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Orders</h3>
              <p className="text-3xl font-bold text-blue-600 mt-2">{stats.orders}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <ShoppingCart className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Stores</h3>
              <p className="text-3xl font-bold text-purple-600 mt-2">{stats.stores}</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <Store className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Products</h3>
              <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.products}</p>
            </div>
            <div className="bg-indigo-100 p-3 rounded-full">
              <Package className="h-8 w-8 text-indigo-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-600">Total Customers</h3>
              <p className="text-3xl font-bold text-pink-600 mt-2">{stats.customers}</p>
            </div>
            <div className="bg-pink-100 p-3 rounded-full">
              <Users className="h-8 w-8 text-pink-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
            <Link href="/management/orders" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              View All →
            </Link>
          </div>
        </div>
        
        {recentOrders.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-600 text-center">No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Store
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link href={`/management/orders/${order.id}`} className="text-blue-600 hover:text-blue-800 font-medium">
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.store_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{order.customer_name}</div>
                      <div className="text-sm text-gray-500">{order.customer_email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      £{parseFloat(order.total_amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${order.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                        ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                        ${order.status === 'processing' ? 'bg-blue-100 text-blue-800' : ''}
                        ${order.status === 'shipped' ? 'bg-purple-100 text-purple-800' : ''}
                        ${order.status === 'cancelled' ? 'bg-red-100 text-red-800' : ''}
                      `}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('en-GB')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

