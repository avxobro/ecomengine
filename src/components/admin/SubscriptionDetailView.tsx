'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Package, User, MapPin, CreditCard, History, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

interface SubscriptionDetailViewProps {
  subscription: any;
  orders: any[];
  history: any[];
}

export default function SubscriptionDetailView({ subscription, orders, history }: SubscriptionDetailViewProps) {
  const shippingAddress = subscription.shipping_address 
    ? (typeof subscription.shipping_address === 'string' 
        ? JSON.parse(subscription.shipping_address) 
        : subscription.shipping_address)
    : null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'cancelled': return 'bg-red-500';
      case 'incomplete': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Subscription Details</h1>
          <p className="text-gray-600 mt-1">ID: {subscription.id}</p>
        </div>
        <Badge className={`${getStatusColor(subscription.status)} text-white text-lg px-4 py-2`}>
          {subscription.status.toUpperCase()}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-semibold">{subscription.customer_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold">{subscription.customer_email}</p>
            </div>
            {subscription.customer_phone && (
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-semibold">{subscription.customer_phone}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-600">Store</p>
              <p className="font-semibold">{subscription.store_name}</p>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Subscription Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Stripe Subscription ID</p>
              <p className="font-mono text-sm">{subscription.stripe_subscription_id}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Price per Delivery</p>
              <p className="font-semibold text-lg">£{parseFloat(subscription.price).toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Quantity</p>
              <p className="font-semibold">{subscription.quantity}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Current Period</p>
              <p className="font-semibold">
                {new Date(subscription.current_period_start).toLocaleDateString()} - {new Date(subscription.current_period_end).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Shipping Address */}
        {shippingAddress && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                <p className="font-semibold">{shippingAddress.full_name}</p>
                <p>{shippingAddress.address_line1}</p>
                {shippingAddress.address_line2 && <p>{shippingAddress.address_line2}</p>}
                <p>{shippingAddress.city}, {shippingAddress.postcode}</p>
                {shippingAddress.phone && <p className="text-sm text-gray-600">Phone: {shippingAddress.phone}</p>}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-gray-600">Stripe Customer ID</p>
              <p className="font-mono text-sm">{subscription.stripe_customer_id}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Created</p>
              <p className="font-semibold">{new Date(subscription.created_at).toLocaleString()}</p>
            </div>
            {subscription.cancelled_at && (
              <div>
                <p className="text-sm text-gray-600">Cancelled</p>
                <p className="font-semibold text-red-600">{new Date(subscription.cancelled_at).toLocaleString()}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Subscription Orders ({orders.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-gray-600">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                  <div>
                    <p className="font-semibold">Order #{order.order_number}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()} - £{parseFloat(order.total_amount).toFixed(2)}
                    </p>
                    {order.delivery_date && (
                      <p className="text-sm text-gray-600">
                        Delivery: {new Date(order.delivery_date).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge>{order.status}</Badge>
                    <Link href={`/management/orders/${order.id}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Subscription History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-gray-600">No history</p>
          ) : (
            <div className="space-y-3">
              {history.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-3 border-l-4 border-blue-500 bg-gray-50">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{event.event_type}</Badge>
                      <p className="text-sm text-gray-600">
                        {new Date(event.created_at).toLocaleString()}
                      </p>
                    </div>
                    {event.event_data && (
                      <pre className="text-xs mt-2 bg-white p-2 rounded overflow-x-auto">
                        {JSON.stringify(event.event_data, null, 2)}
                      </pre>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Link href="/management/subscriptions">
          <Button variant="outline">Back to Subscriptions</Button>
        </Link>
        <Link href={`https://dashboard.stripe.com/subscriptions/${subscription.stripe_subscription_id}`} target="_blank">
          <Button variant="outline">View in Stripe</Button>
        </Link>
      </div>
    </div>
  );
}
