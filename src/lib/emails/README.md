# Email System

Email templates and utilities for transactional emails.

## Structure

```
src/lib/emails/
├── bubblo/
│   └── base.html          # Base template for Bubblo emails
├── fonzo/
│   └── base.html          # Base template for Fonzo emails
├── email-client.ts        # Email client with Mailjet SMTP
└── README.md              # This file
```

## Environment Variables

Add these to your `.env.local`:

```env
MAILJET_SMTP_API_KEY=your_api_key_here
MAILJET_SMTP_API_SECRET=your_api_secret_here
MAILJET_FROM_BUBBLO=info@drinkbubblo.com
MAILJET_FROM_FONZO=info@drinkfonzo.com
```

## Usage

```typescript
import { sendEmail } from '@/lib/emails/email-client';

await sendEmail({
  to: 'customer@example.com',
  subject: 'Welcome to Bubblo!',
  brand: 'bubblo',
  template: 'base', // Optional, defaults to 'base'
  data: {
    customer_name: 'John Doe',
    customer_email: 'customer@example.com',
    customer_phone: '+44 1234 567890',
    content: '<p>Thank you for joining us!</p>',
    show_customer_info: true, // Optional
  },
});
```

## Template Variables

### Available Placeholders

- `{{customer_name}}` - Customer's name
- `{{customer_email}}` - Customer's email
- `{{customer_phone}}` - Customer's phone (if provided)
- `{{subject}}` - Email subject
- `{{content}}` - Main email content (HTML)
- `{{current_year}}` - Current year
- `{{unsubscribe_url}}` - Unsubscribe link
- `{{preferences_url}}` - Email preferences link

### Conditional Blocks

```html
{{#if show_customer_info}}
<div>Customer info here</div>
{{/if}}
```

## Adding New Templates

1. Create a new HTML file in the brand folder: `src/lib/emails/bubblo/order-confirmation.html`
2. Use the base template structure or create a custom one
3. Use template variables as needed

## Email Templates (To Be Created)

- Order Confirmation
- Order Shipped
- Order Delivered
- Subscription Created
- Subscription Renewal
- Subscription Cancelled
- Password Reset
- Account Verification
- Welcome Email

## Design Guidelines

- Plain white background
- Grey borders (#e0e0e0)
- Lots of white space
- Simple, transactional style
- Google-like minimalism
- No background headers/images (for now)



