/**
 * Example usage of the email system
 * 
 * This file shows how to send emails using the email client
 */

import { sendEmail } from './email-client';

// Example: Send a welcome email
export async function sendWelcomeEmail(
  customerEmail: string,
  customerName: string,
  brand: 'bubblo' | 'fonzo'
) {
  await sendEmail({
    to: customerEmail,
    subject: `Welcome to ${brand === 'bubblo' ? 'Bubblo' : 'Fonzo'}!`,
    brand: brand,
    data: {
      customer_name: customerName,
      customer_email: customerEmail,
      content: `
        <p>Thank you for joining us! We're excited to have you on board.</p>
        <p>You can now browse our products and start ordering your favorite drinks.</p>
      `,
      show_customer_info: false, // Set to true to show customer info box
    },
  });
}

// Example: Send order confirmation
export async function sendOrderConfirmation(
  customerEmail: string,
  customerName: string,
  orderNumber: string,
  totalAmount: number,
  brand: 'bubblo' | 'fonzo'
) {
  await sendEmail({
    to: customerEmail,
    subject: `Order Confirmation - ${orderNumber}`,
    brand: brand,
    data: {
      customer_name: customerName,
      customer_email: customerEmail,
      content: `
        <h1>Order Confirmed!</h1>
        <p>Thank you for your order. We've received it and will start processing it right away.</p>
        <div class="info-box">
          <strong>Order Number:</strong> ${orderNumber}<br>
          <strong>Total:</strong> £${totalAmount.toFixed(2)}
        </div>
        <p>You'll receive another email once your order ships.</p>
      `,
      show_customer_info: true,
    },
  });
}



