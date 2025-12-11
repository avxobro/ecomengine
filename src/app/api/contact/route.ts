import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { name, email, subject, message, storeSlug } = await request.json();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Create transporter using Mailjet SMTP
    const transporter = nodemailer.createTransport({
      host: 'in-v3.mailjet.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAILJET_SMTP_API_KEY,
        pass: process.env.MAILJET_SMTP_API_SECRET,
      },
    });

    // Determine store-specific details
    const storeDetails = {
      bubblo: {
        name: 'Bubblo',
        fromEmail: process.env.MAILJET_FROM_BUBBLO || 'info@drinkbubblo.com',
      },
      fonzo: {
        name: 'Fonzo',
        fromEmail: process.env.MAILJET_FROM_FONZO || 'info@drinkfonzo.com',
      },
    };

    const store = storeDetails[storeSlug as keyof typeof storeDetails] || storeDetails.bubblo;

    // Email content
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0F140A; border-bottom: 3px solid #FF4A5D; padding-bottom: 10px;">
          New Contact Form Message - ${store.name}
        </h2>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="color: #0F140A; margin-top: 0;">Contact Details</h3>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Subject:</strong> ${subject}</p>
        </div>
        
        <div style="background: #fff; padding: 20px; border: 2px solid #8BD2FC; border-radius: 8px;">
          <h3 style="color: #0F140A; margin-top: 0;">Message</h3>
          <p style="line-height: 1.6; white-space: pre-wrap;">${message}</p>
        </div>
        
        <div style="margin-top: 20px; padding: 15px; background: #FFEE3E; border-radius: 8px;">
          <p style="margin: 0; font-size: 14px; color: #0F140A;">
            <strong>Reply to:</strong> <a href="mailto:${email}">${email}</a><br>
            <strong>Received:</strong> ${new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' })}
          </p>
        </div>
      </div>
    `;

    const textContent = `
New Contact Form Message - ${store.name}

Contact Details:
Name: ${name}
Email: ${email}
Subject: ${subject}

Message:
${message}

Reply to: ${email}
Received: ${new Date().toLocaleString('en-GB', { timeZone: 'Europe/London' })}
    `;

    // Send email to both admin addresses
    const adminEmail1 = process.env.ADMIN_ORDER_ALERTS_EMAIL_1;
    const adminEmail2 = process.env.ADMIN_ORDER_ALERTS_EMAIL_2;

    if (!adminEmail1) {
      return NextResponse.json(
        { error: 'Admin email not configured' },
        { status: 500 }
      );
    }

    // Prepare recipients
    const recipients = [adminEmail1];
    if (adminEmail2) {
      recipients.push(adminEmail2);
    }

    // Send email
    await transporter.sendMail({
      from: `"${store.name} Contact Form" <${store.fromEmail}>`,
      to: adminEmail1,
      cc: adminEmail2 || undefined,
      replyTo: email,
      subject: `[${store.name}] Contact Form: ${subject}`,
      text: textContent,
      html: htmlContent,
    });

    // Send confirmation email to customer
    const confirmationHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #8BD2FC; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: #0F140A; margin: 0; font-size: 28px;">Thank You!</h1>
        </div>
        
        <div style="background: #fff; padding: 30px; border: 2px solid #8BD2FC; border-top: none; border-radius: 0 0 8px 8px;">
          <p style="font-size: 18px; color: #0F140A; margin-bottom: 20px;">
            Hi ${name},
          </p>
          
          <p style="line-height: 1.6; color: #0F140A;">
            Thank you for contacting ${store.name}! We've received your message and will get back to you as soon as possible.
          </p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #0F140A; margin-top: 0;">Your Message</h3>
            <p><strong>Subject:</strong> ${subject}</p>
            <p style="white-space: pre-wrap;">${message}</p>
          </div>
          
          <p style="line-height: 1.6; color: #0F140A;">
            If you have any urgent questions, feel free to reach out to us directly at ${store.fromEmail}.
          </p>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #FF4A5D; font-weight: bold; margin: 0;">
              The ${store.name} Team 🫧
            </p>
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"${store.name}" <${store.fromEmail}>`,
      to: email,
      subject: `Thank you for contacting ${store.name}`,
      html: confirmationHtml,
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Message sent successfully' 
    });

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to send message. Please try again.' },
      { status: 500 }
    );
  }
}