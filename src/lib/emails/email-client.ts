import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

type StoreBrand = 'bubblo' | 'fonzo';

interface EmailOptions {
  to: string;
  cc?: string;
  subject: string;
  brand: StoreBrand;
  template?: string; // Template name (without .html extension)
  data: {
    customer_name?: string;
    customer_email?: string;
    customer_phone?: string;
    subject?: string;
    content?: string;
    show_customer_info?: boolean;
    [key: string]: any; // Allow additional dynamic data
  };
}

interface MailjetConfig {
  apiKey: string;
  apiSecret: string;
  fromEmail: string;
}

class EmailClient {
  private transporter: nodemailer.Transporter | null = null;
  private mailjetConfig: {
    bubblo: MailjetConfig;
    fonzo: MailjetConfig;
  };

  constructor() {
    // Get Mailjet credentials from environment
    const bubbloApiKey = process.env.MAILJET_SMTP_API_KEY;
    const bubbloApiSecret = process.env.MAILJET_SMTP_API_SECRET;
    const bubbloFrom = process.env.MAILJET_FROM_BUBBLO;

    const fonzoApiKey = process.env.MAILJET_SMTP_API_KEY; // Can be same or different
    const fonzoApiSecret = process.env.MAILJET_SMTP_API_SECRET; // Can be same or different
    const fonzoFrom = process.env.MAILJET_FROM_FONZO;

    if (!bubbloApiKey || !bubbloApiSecret || !bubbloFrom) {
      console.warn('Mailjet credentials not configured. Email sending will be disabled.');
    }

    this.mailjetConfig = {
      bubblo: {
        apiKey: bubbloApiKey || '',
        apiSecret: bubbloApiSecret || '',
        fromEmail: bubbloFrom || 'info@drinkbubblo.com',
      },
      fonzo: {
        apiKey: fonzoApiKey || bubbloApiKey || '',
        apiSecret: fonzoApiSecret || bubbloApiSecret || '',
        fromEmail: fonzoFrom || 'info@drinkfonzo.com',
      },
    };

    // Initialize transporter if credentials are available
    if (bubbloApiKey && bubbloApiSecret) {
      this.transporter = nodemailer.createTransport({
        host: 'in-v3.mailjet.com',
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: bubbloApiKey,
          pass: bubbloApiSecret,
        },
      });
    }
  }

  /**
   * Load and render HTML template
   */
  private async loadTemplate(brand: StoreBrand, templateName: string = 'base'): Promise<string> {
    const templatePath = path.join(process.cwd(), 'src', 'lib', 'emails', brand, `${templateName}.html`);

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found: ${templatePath}`);
    }

    return fs.readFileSync(templatePath, 'utf-8');
  }

  /**
   * Simple template replacement (replace {{variable}} with values)
   */
  private replaceTemplateVariables(template: string, data: Record<string, any>): string {
    let html = template;

    // Handle customer info section
    if (data.show_customer_info) {
      const customerInfoHtml = `
        <div class="customer-info">
          <strong>Your Information:</strong><br>
          Name: ${data.customer_name || 'N/A'}<br>
          Email: ${data.customer_email || 'N/A'}<br>
          ${data.customer_phone ? `Phone: ${data.customer_phone}<br>` : ''}
        </div>
      `;
      html = html.replace(/\{\{CUSTOMER_INFO_SECTION\}\}/g, customerInfoHtml);
    } else {
      html = html.replace(/\{\{CUSTOMER_INFO_SECTION\}\}/g, '');
    }

    // Handle ORDER_ITEMS section
    if (data.order_items && Array.isArray(data.order_items)) {
      const orderItemsHtml = data.order_items.map((item: any) => `
        <div class="order-item">
          <div class="order-item-row">
            <span><strong style="color: #ffffff;">${item.name || 'Product'}</strong> × ${item.quantity || 1}</span>
            <span>${item.price || '0.00'}</span>
          </div>${item.variant ? `
          <div style="font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 5px;">${item.variant}</div>` : ''}
        </div>
      `).join('');
      html = html.replace(/\{\{ORDER_ITEMS\}\}/g, orderItemsHtml);
    } else {
      html = html.replace(/\{\{ORDER_ITEMS\}\}/g, '');
    }

    // Handle STATUS_BADGE section
    if (data.order_status) {
      const status = data.order_status.toLowerCase();
      let badgeClass = '';
      let badgeText = '';

      if (status === 'shipped') {
        badgeClass = 'status-shipped';
        badgeText = 'SHIPPED';
      } else if (status === 'cancelled') {
        badgeClass = 'status-cancelled';
        badgeText = 'CANCELLED';
      } else if (status === 'refunded') {
        badgeClass = 'status-refunded';
        badgeText = 'REFUNDED';
      } else if (status === 'delivered') {
        badgeClass = 'status-delivered';
        badgeText = 'DELIVERED';
      } else if (status === 'processing') {
        badgeClass = 'status-processing';
        badgeText = 'PROCESSING';
      }

      if (badgeClass && badgeText) {
        const badgeHtml = `<div class="status-badge ${badgeClass}">${badgeText}</div>`;
        html = html.replace(/\{\{STATUS_BADGE\}\}/g, badgeHtml);
      } else {
        html = html.replace(/\{\{STATUS_BADGE\}\}/g, '');
      }
    } else {
      html = html.replace(/\{\{STATUS_BADGE\}\}/g, '');
    }

    // Handle ORDER_UPDATE_CONTENT section
    if (data.order_status) {
      const status = data.order_status.toLowerCase();
      let contentHtml = '';

      if (status === 'shipped') {
        contentHtml = `<p>Great news! Your order has been shipped and is on its way to you.</p>`;
      } else if (status === 'cancelled') {
        contentHtml = `<p>We've cancelled your order as requested. If you've already been charged, a refund will be processed within 5-10 business days.</p>`;
      } else if (status === 'refunded') {
        contentHtml = `<p>Your refund has been processed. The amount will be credited back to your original payment method within 5-10 business days.</p>`;
      } else if (status === 'delivered') {
        contentHtml = `<p>Your order has been delivered! We hope you enjoy your purchase.</p>`;
      } else if (status === 'processing') {
        contentHtml = `<p>Your order is being processed and will be shipped soon.</p>`;
      } else {
        contentHtml = `<p>Your order status has been updated to: <strong>${data.order_status}</strong></p>`;
      }

      html = html.replace(/\{\{ORDER_UPDATE_CONTENT\}\}/g, contentHtml);
    } else {
      html = html.replace(/\{\{ORDER_UPDATE_CONTENT\}\}/g, '');
    }

    // Handle TRACKING_SECTION
    if (data.tracking_number && data.tracking_url) {
      const trackingHtml = `
        <h2>Tracking Information</h2>
        <div class="tracking-info">
          <strong>Tracking Number:</strong> ${data.tracking_number}<br>
          <strong>Track Your Order:</strong> <a href="${data.tracking_url}" style="color: #93D1FD;">${data.tracking_url}</a>
        </div>
      `;
      html = html.replace(/\{\{TRACKING_SECTION\}\}/g, trackingHtml);
    } else {
      html = html.replace(/\{\{TRACKING_SECTION\}\}/g, '');
    }

    // Handle REFUND_SECTION
    if (data.refund_amount && data.order_status === 'refunded') {
      const refundHtml = `
        <div class="info-box">
          <strong>Refund Amount:</strong> <span style="color: #FF4A5D;">${data.refund_amount}</span><br>
          <strong>Refund Reason:</strong> ${data.refund_reason || 'Customer request'}<br>
          <strong>Processing Time:</strong> 5-10 business days
        </div>
      `;
      html = html.replace(/\{\{REFUND_SECTION\}\}/g, refundHtml);
    } else {
      html = html.replace(/\{\{REFUND_SECTION\}\}/g, '');
    }

    // Handle {{#if}} conditionals (simple implementation)
    // Replace {{#if variable}}...{{/if}} with content if variable is truthy
    html = html.replace(/\{\{#if\s+(\w+)\}\}([\s\S]*?)\{\{\/if\}\}/g, (match, variable, content) => {
      if (data[variable]) {
        return content;
      }
      return '';
    });

    // Replace all {{variable}} with values
    html = html.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      if (data[key] !== undefined) {
        return String(data[key]);
      }
      // Handle special cases
      if (key === 'current_year') {
        return new Date().getFullYear().toString();
      }
      return match;
    });

    return html;
  }

  /**
   * Get from email address for brand
   */
  private getFromEmail(brand: StoreBrand): string {
    return this.mailjetConfig[brand].fromEmail;
  }

  /**
   * Send email
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    if (!this.transporter) {
      console.error('Email transporter not initialized. Check Mailjet credentials.');
      throw new Error('Email service not configured');
    }

    try {
      // Load template
      const template = await this.loadTemplate(options.brand, options.template);

      // Prepare template data
      const templateData = {
        subject: options.subject,
        customer_name: options.data.customer_name || 'Customer',
        customer_email: options.data.customer_email || options.to,
        customer_phone: options.data.customer_phone || '',
        show_customer_info: options.data.show_customer_info || false,
        content: options.data.content || '',
        unsubscribe_url: `${this.getBrandUrl(options.brand)}/account/preferences`,
        preferences_url: `${this.getBrandUrl(options.brand)}/account/preferences`,
        ...options.data, // Merge all additional data
      };

      // Render template
      const html = this.replaceTemplateVariables(template, templateData);

      // Send email
      await this.transporter.sendMail({
        from: `${this.getBrandName(options.brand)} <${this.getFromEmail(options.brand)}>`,
        to: options.to,
        cc: options.cc || undefined,
        subject: options.subject,
        html: html,
      });

      console.log(`Email sent to ${options.to} using ${options.brand} template`);
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  /**
   * Get brand name
   */
  private getBrandName(brand: StoreBrand): string {
    return brand === 'bubblo' ? 'Bubblo' : 'Fonzo';
  }

  /**
   * Get brand URL
   */
  private getBrandUrl(brand: StoreBrand): string {
    // Check for brand-specific domain env vars first
    if (brand === 'bubblo' && process.env.BUBBLO_DOMAIN) {
      return `https://${process.env.BUBBLO_DOMAIN}`;
    }
    if (brand === 'fonzo' && process.env.FONZO_DOMAIN) {
      return `https://${process.env.FONZO_DOMAIN}`;
    }

    // Shared domain - include brand prefix
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    return `${baseUrl}/${brand}`;
  }

  /**
   * Verify email configuration
   */
  async verifyConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      console.error('Email connection verification failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const emailClient = new EmailClient();

// Export convenience functions
export async function sendEmail(options: EmailOptions): Promise<void> {
  return emailClient.sendEmail(options);
}

