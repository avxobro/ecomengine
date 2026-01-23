import { sendEmail } from './email-client';
import pool from '@/lib/db';

interface OrderStatusEmailParams {
  orderId: string;
  newStatus: string;
  trackingNumber?: string;
  trackingUrl?: string;
  refundAmount?: string;
  refundReason?: string;
}

/**
 * Send order status update email to customer
 * Handles: shipped, cancelled, refunded, delivered, etc.
 */
export async function sendOrderStatusEmail(params: OrderStatusEmailParams) {
  const { orderId, newStatus, trackingNumber, trackingUrl, refundAmount, refundReason } = params;

  try {
    // Fetch order details with customer info
    const orderResult = await pool.query(`
      SELECT 
        o.*,
        c.name as customer_name,
        c.email as customer_email,
        c.phone as customer_phone,
        s.slug as store_slug,
        s.name as store_name
      FROM orders o
      JOIN customers c ON o.customer_id = c.id
      JOIN stores s ON o.store_id = s.id
      WHERE o.id = $1
    `, [orderId]);

    if (orderResult.rows.length === 0) {
      console.error(`Order ${orderId} not found`);
      return;
    }

    const order = orderResult.rows[0];
    const brand = order.store_slug as 'bubblo' | 'fonzo';

    // Fetch order items
    const itemsResult = await pool.query(`
      SELECT 
        oi.*,
        p.name as product_name
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [orderId]);

    // Format order items for email
    const orderItems = itemsResult.rows.map(item => ({
      name: item.product_name || 'Product',
      quantity: item.quantity,
      price: `£${parseFloat(item.price_per_unit).toFixed(2)}`,
      variant: item.variant_name || null,
    }));

    // Format shipping address
    const shippingAddress = order.shipping_address 
      ? formatAddress(order.shipping_address)
      : 'N/A';

    // Determine email subject based on status
    let subject = '';
    switch (newStatus.toLowerCase()) {
      case 'shipped':
        subject = `Your Order Has Shipped - ${order.order_number}`;
        break;
      case 'cancelled':
        subject = `Order Cancelled - ${order.order_number}`;
        break;
      case 'refunded':
        subject = `Refund Processed - ${order.order_number}`;
        break;
      case 'delivered':
        subject = `Order Delivered - ${order.order_number}`;
        break;
      default:
        subject = `Order Update - ${order.order_number}`;
    }

    // Send email using order-updated template
    await sendEmail({
      to: order.customer_email,
      subject: subject,
      brand: brand,
      template: 'order-updated',
      data: {
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        order_number: order.order_number,
        order_status: capitalizeStatus(newStatus),
        update_date: new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        order_items: orderItems,
        shipping_amount: order.shipping_amount ? `£${parseFloat(order.shipping_amount).toFixed(2)}` : null,
        order_total: `£${parseFloat(order.total_amount).toFixed(2)}`,
        shipping_address: shippingAddress,
        tracking_number: trackingNumber || null,
        tracking_url: trackingUrl || null,
        refund_amount: refundAmount || null,
        refund_reason: refundReason || null,
        order_url: getOrderUrl(brand, order.id),
      },
    });

    console.log(`Order status email sent to ${order.customer_email} for order ${order.order_number} (status: ${newStatus})`);
  } catch (error) {
    console.error('Error sending order status email:', error);
    // Don't throw - we don't want email failures to break order updates
  }
}

/**
 * Get order URL for brand
 */
function getOrderUrl(brand: 'bubblo' | 'fonzo', orderId: string): string {
  // Check for brand-specific domain env vars first
  const brandDomain = brand === 'bubblo' 
    ? process.env.BUBBLO_DOMAIN 
    : process.env.FONZO_DOMAIN;
  
  if (brandDomain) {
    // Custom domain - no brand prefix needed
    return `https://${brandDomain}/account/orders/${orderId}`;
  }
  
  // Shared domain - include brand prefix
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/${brand}/account/orders/${orderId}`;
}

/**
 * Format address object to string
 */
function formatAddress(address: any): string {
  if (typeof address === 'string') {
    return address;
  }

  const parts = [
    address.title && address.first_name && address.last_name 
      ? `${address.title} ${address.first_name} ${address.last_name}`
      : address.name || '',
    address.line1 || '',
    address.line2 || '',
    address.city || '',
    address.postal_code || '',
    address.phone ? `Phone: ${address.phone}` : '',
  ].filter(Boolean);

  return parts.join('<br>');
}

/**
 * Capitalize status for display
 */
function capitalizeStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}
