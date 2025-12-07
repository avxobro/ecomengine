# Email System Setup

## Environment Variables

Add these to your `.env.local` file:

```env
# Mailjet SMTP Configuration
MAILJET_SMTP_API_KEY=your_mailjet_api_key_here
MAILJET_SMTP_API_SECRET=your_mailjet_api_secret_here

# From Email Addresses
MAILJET_FROM_BUBBLO=info@drinkbubblo.com
MAILJET_FROM_FONZO=info@drinkfonzo.com
```

## Getting Mailjet Credentials

1. Sign up at [Mailjet](https://www.mailjet.com/)
2. Go to **Account Settings** → **API Keys**
3. Copy your **API Key** → `MAILJET_SMTP_API_KEY`
4. Copy your **Secret Key** → `MAILJET_SMTP_API_SECRET`
5. Add verified sender email addresses in Mailjet Dashboard

## Template Structure

Each brand has its own template folder:
- `src/lib/emails/bubblo/` - Bubblo email templates
- `src/lib/emails/fonzo/` - Fonzo email templates

## Base Template

Each brand has a `base.html` template with:
- Clean, minimal design
- White background
- Grey borders
- Customer information placeholders
- Brand-specific styling

## Usage Example

```typescript
import { sendEmail } from '@/lib/emails/email-client';

// Send welcome email
await sendEmail({
  to: customer.email,
  subject: 'Welcome to Bubblo!',
  brand: 'bubblo',
  data: {
    customer_name: customer.name,
    customer_email: customer.email,
    content: '<p>Thank you for joining us!</p>',
  },
});
```

## Testing

```typescript
// Verify email connection
import { emailClient } from '@/lib/emails/email-client';

const isConnected = await emailClient.verifyConnection();
console.log('Email service connected:', isConnected);
```

## Next Steps

Once base templates are approved, we'll create:
- Order confirmation emails
- Shipping notifications
- Subscription emails
- Password reset emails
- Account verification emails



