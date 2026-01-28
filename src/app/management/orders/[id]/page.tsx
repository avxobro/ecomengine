import { getAdminCookie } from '@/lib/auth/cookies';
import { verifyToken } from '@/lib/auth/jwt';
import { redirect } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { OrderControls } from '@/components/management/OrderControls';

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function getOrderDetails(orderId: string) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/management/orders/${orderId}`, {
    cache: 'no-store',
    headers: {
      Cookie: `admin-token=${await (await import('@/lib/auth/cookies')).getAdminCookie()}`,
    },
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export default async function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const token = await getAdminCookie();

  if (!token) {
    redirect('/management/login');
  }

  const admin = await verifyToken(token);

  if (!admin) {
    redirect('/management/login');
  }

  const { id } = await params;
  const data = await getOrderDetails(id);

  if (!data) {
    redirect('/management/orders');
  }

  const { order, items, payment } = data;

  return (
    <div className="p-8">
      <div className="mb-8">
        <a
          href="/management/orders"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-4"
        >
          ← Back to Orders
        </a>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order Details</h1>
            <p className="text-gray-600 mt-2">Order #{order.order_number}</p>
          </div>
          <Badge variant={order.status === 'delivered' ? 'default' : 'secondary'} className="text-lg px-4 py-2">
            {order.status}
          </Badge>
        </div>

        <OrderControls
          orderId={order.id}
          orderStatus={order.status}
          paymentStatus={payment?.status}
          paymentTotal={parseFloat(order.total_amount)}
          stripePaymentId={payment?.stripe_payment_id}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium">{order.customer_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{order.customer_email}</p>
              </div>
              {order.customer_phone && (
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium">{order.customer_phone}</p>
                </div>
              )}
              {order.shipping_address && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-2">Shipping Address</p>
                  <div className="text-sm text-gray-900">
                    <p className="font-medium">{order.shipping_address.full_name}</p>
                    <p>{order.shipping_address.address_line1}</p>
                    {order.shipping_address.address_line2 && <p>{order.shipping_address.address_line2}</p>}
                    <p>{order.shipping_address.city}, {order.shipping_address.postcode}</p>
                    <p className="mt-1">{order.shipping_address.phone}</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Order Information */}
        <Card>
          <CardHeader>
            <CardTitle>Order Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Store</p>
                <p className="font-medium">{order.store_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Order Date</p>
                <p className="font-medium">
                  {new Date(order.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Updated</p>
                <p className="font-medium">
                  {new Date(order.updated_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Information */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {order.subtotal_amount && order.subtotal_amount !== order.total_amount && (
                <div>
                  <p className="text-sm text-gray-600">Subtotal</p>
                  <p className="font-medium">£{parseFloat(order.subtotal_amount).toFixed(2)}</p>
                </div>
              )}
              {order.shipping_amount && parseFloat(order.shipping_amount) > 0 && (
                <div>
                  <p className="text-sm text-gray-600">Shipping</p>
                  <p className="font-medium">£{parseFloat(order.shipping_amount).toFixed(2)}</p>
                </div>
              )}
              {order.vat_amount && parseFloat(order.vat_amount) > 0 && (
                <div>
                  <p className="text-sm text-gray-600">VAT ({(parseFloat(order.vat_rate || 0) * 100).toFixed(1)}%)</p>
                  <p className="font-medium">£{parseFloat(order.vat_amount).toFixed(2)}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">Total Amount{order.vat_amount && parseFloat(order.vat_amount) > 0 ? ' (inc. VAT)' : ''}</p>
                <p className="text-2xl font-bold text-gray-900">
                  £{parseFloat(order.total_amount).toFixed(2)}
                </p>
              </div>
              {payment && (
                <>
                  <div>
                    <p className="text-sm text-gray-600">Payment Status</p>
                    <Badge variant={payment.status === 'completed' ? 'default' : 'secondary'}>
                      {payment.status}
                    </Badge>
                  </div>
                  {payment.stripe_payment_id && (
                    <div>
                      <p className="text-sm text-gray-600">Payment ID</p>
                      <p className="text-xs font-mono">{payment.stripe_payment_id}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Items */}
      <Card>
        <CardHeader>
          <CardTitle>Order Items</CardTitle>
          <CardDescription>{items.length} item(s) in this order</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Unit Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {item.product_name}
                    {item.vat_amount && parseFloat(item.vat_amount) > 0 && (
                      <div className="text-xs text-gray-500">
                        Subtotal: £{parseFloat(item.subtotal_amount || item.price_at_purchase * item.quantity).toFixed(2)} +
                        VAT: £{parseFloat(item.vat_amount).toFixed(2)}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>
                    £{parseFloat(item.price_at_purchase).toFixed(2)}
                    {item.vat_amount && parseFloat(item.vat_amount) > 0 && (
                      <div className="text-xs text-gray-500">inc. VAT</div>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    £{(item.quantity * parseFloat(item.price_at_purchase)).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
              {order.subtotal_amount && order.subtotal_amount !== order.total_amount && (
                <TableRow>
                  <TableCell colSpan={3} className="text-right">
                    Subtotal
                  </TableCell>
                  <TableCell className="text-right">
                    £{parseFloat(order.subtotal_amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              )}
              {order.shipping_amount && parseFloat(order.shipping_amount) > 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-right">
                    Shipping
                  </TableCell>
                  <TableCell className="text-right">
                    £{parseFloat(order.shipping_amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              )}
              {order.vat_amount && parseFloat(order.vat_amount) > 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-right">
                    VAT ({(parseFloat(order.vat_rate || 0) * 100).toFixed(1)}%)
                  </TableCell>
                  <TableCell className="text-right">
                    £{parseFloat(order.vat_amount).toFixed(2)}
                  </TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell colSpan={3} className="text-right font-semibold">
                  Order Total{order.vat_amount && parseFloat(order.vat_amount) > 0 ? ' (inc. VAT)' : ''}
                </TableCell>
                <TableCell className="text-right text-xl font-bold">
                  £{parseFloat(order.total_amount).toFixed(2)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

