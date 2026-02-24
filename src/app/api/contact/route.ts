import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { name, email, company, message, storeSlug, subject } = await request.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create Mailjet transporter
    const transporter = nodemailer.createTransport({
      host: 'in-v3.mailjet.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAILJET_SMTP_API_KEY,
        pass: process.env.MAILJET_SMTP_API_SECRET,
      },
    });

    const adminEmail1 = process.env.ADMIN_ORDER_ALERTS_EMAIL_1;
    const adminEmail2 = process.env.ADMIN_ORDER_ALERTS_EMAIL_2;

    if (!adminEmail1) {
      return NextResponse.json(
        { error: 'Admin email not configured' },
        { status: 500 }
      );
    }

    let fromEmail = process.env.MAILJET_FROM_FAIRWAY || 'info@fairwaybrands.co.uk';
    let emailSubject = `FairwayBrands New Message from ${name}`;
    let htmlContent = '';
    let textContent = '';

    if (storeSlug === 'bubblo') {
      // Bubblo Specific Configuration
      fromEmail = process.env.MAILJET_FROM_BUBBLO || 'info@drinkbubblo.com';
      emailSubject = `Bubblo Contact: ${subject || 'New Message'} - from ${name}`;

      // Clean, plain grey template for Bubblo
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; color: #333333;">
          <div style="padding: 20px; border-bottom: 2px solid #eeeeee;">
            <h2 style="margin: 0; color: #333333;">New Contact Message</h2>
            <p style="margin: 5px 0 0; color: #F8F8F8; font-size: 14px;">Received via Bubblo Contact Form</p>
          </div>
          
          <div style="padding: 20px;">
            <div style="margin-bottom: 20px;">
              <p style="margin: 0 0 5px; font-weight: bold; color: #F8F8F8; font-size: 12px; text-transform: uppercase;">From</p>
              <p style="margin: 0; font-size: 16px;">${name} (<a href="mailto:${email}" style="color: #333333; text-decoration: none;">${email}</a>)</p>
            </div>

            ${subject ? `
            <div style="margin-bottom: 20px;">
              <p style="margin: 0 0 5px; font-weight: bold; color: #F8F8F8; font-size: 12px; text-transform: uppercase;">Subject</p>
              <p style="margin: 0; font-size: 16px;">${subject}</p>
            </div>
            ` : ''}

            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px; border: 1px solid #eeeeee;">
              <p style="margin: 0 0 10px; font-weight: bold; color: #F8F8F8; font-size: 12px; text-transform: uppercase;">Message</p>
              <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; color: #333333;">${message}</p>
            </div>
          </div>
          
          <div style="padding: 20px; border-top: 2px solid #eeeeee; text-align: center;">
            <p style="margin: 0; color: #999999; font-size: 12px;">
              Sent via Bubblo Storefront
            </p>
          </div>
        </div>
      `;

      textContent = `
New Bubblo Contact Message
--------------------------
From: ${name} (${email})
Subject: ${subject || 'N/A'}

Message:
${message}

--------------------------
Sent via Bubblo Storefront
      `;

    } else if (storeSlug === 'fonzo') {
      // Fonzo Specific Configuration
      fromEmail = process.env.MAILJET_FROM_FONZO || 'info@drinkfonzo.com';
      emailSubject = `Fonzo Contact: ${subject || 'New Message'} - from ${name}`;

      // Clean, plain grey template for Fonzo
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; color: #333333;">
          <div style="padding: 20px; border-bottom: 2px solid #eeeeee;">
            <h2 style="margin: 0; color: #333333;">New Contact Message</h2>
            <p style="margin: 5px 0 0; color: #F8F8F8; font-size: 14px;">Received via Fonzo Contact Form</p>
          </div>
          
          <div style="padding: 20px;">
            <div style="margin-bottom: 20px;">
              <p style="margin: 0 0 5px; font-weight: bold; color: #F8F8F8; font-size: 12px; text-transform: uppercase;">From</p>
              <p style="margin: 0; font-size: 16px;">${name} (<a href="mailto:${email}" style="color: #333333; text-decoration: none;">${email}</a>)</p>
            </div>

            ${subject ? `
            <div style="margin-bottom: 20px;">
              <p style="margin: 0 0 5px; font-weight: bold; color: #F8F8F8; font-size: 12px; text-transform: uppercase;">Subject</p>
              <p style="margin: 0; font-size: 16px;">${subject}</p>
            </div>
            ` : ''}

            <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px; border: 1px solid #eeeeee;">
              <p style="margin: 0 0 10px; font-weight: bold; color: #F8F8F8; font-size: 12px; text-transform: uppercase;">Message</p>
              <p style="margin: 0; white-space: pre-wrap; line-height: 1.6; color: #333333;">${message}</p>
            </div>
          </div>
          
          <div style="padding: 20px; border-top: 2px solid #eeeeee; text-align: center;">
            <p style="margin: 0; color: #999999; font-size: 12px;">
              Sent via Fonzo Storefront
            </p>
          </div>
        </div>
      `;

      textContent = `
New Fonzo Contact Message
--------------------------
From: ${name} (${email})
Subject: ${subject || 'N/A'}

Message:
${message}

--------------------------
Sent via Fonzo Storefront
      `;

    } else {
      // Default Fairway Brands Configuration
      htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">New Contact Form Submission</h2>
          
          <div style="background-color: ##F8F8F8; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 10px 0;"><strong>Name:</strong> ${name}</p>
            <p style="margin: 10px 0;"><strong>Email:</strong> ${email}</p>
            ${company ? `<p style="margin: 10px 0;"><strong>Company:</strong> ${company}</p>` : ''}
          </div>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #333;">Message:</h3>
            <p style="white-space: pre-wrap; line-height: 1.6;">${message}</p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
          
          <p style="color: #666; font-size: 12px;">
            This email was sent from the Fairway Brands contact form.
          </p>
        </div>
      `;

      textContent = `
New Contact Form Submission

Name: ${name}
Email: ${email}
${company ? `Company: ${company}` : ''}

Message:
${message}

---
This email was sent from the Fairway Brands contact form.
      `;
    }

    // Build CC list - only include if adminEmail2 exists
    const mailOptions: any = {
      from: fromEmail,
      to: adminEmail1,
      subject: emailSubject,
      html: htmlContent,
      text: textContent,
    };

    // Add CC if second admin email exists
    if (adminEmail2) {
      mailOptions.cc = adminEmail2;
    }

    // Send email
    await transporter.sendMail(mailOptions);

    return NextResponse.json(
      { success: true, message: 'Email sent successfully' },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send email' },
      { status: 500 }
    );
  }
}
