import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { checkRateLimit } from './rate-limit';

// Force this route to be dynamic (server-side) - required for Vercel
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Helper function to sanitize input
function sanitizeInput(input: string): string {
  // Remove any potential XSS attempts
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .trim()
    .slice(0, 1000); // Limit length
}

// Validate email format
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// The form renders a hidden "website" field no human can see, and reports how
// long the page was open before submit. Filled honeypot or an instant submit
// means not-a-human; we accept silently (no signal for the bot to adapt to).
function looksAutomated(body: Record<string, unknown>): string | null {
  if (typeof body.website === 'string' && body.website.length > 0) {
    return 'honeypot';
  }
  if (typeof body.elapsedMs !== 'number' || body.elapsedMs < 3000) {
    return 'too-fast';
  }
  return null;
}

// Create reusable transporter object using SMTP
function createTransporter() {
  // Direct SMTP configuration - no third party service
  // You can use your own SMTP server or your email provider's SMTP

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      // Optional: increase security
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production'
      }
    });
  }

  // Fallback for development - just log
  return null;
}

export async function POST(request: Request) {
  try {
    // Check rate limit
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
               request.headers.get('x-real-ip') ||
               'unknown';

    const { allowed, retryAfter } = checkRateLimit(ip);

    if (!allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please try again in ${retryAfter} seconds.` },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } }
      );
    }

    const body = await request.json();

    // Validate required fields
    const requiredFields = ['name', 'email'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate email
    if (!isValidEmail(body.email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Drop automated submissions silently (success-shaped response, nothing sent).
    const automated = looksAutomated(body);
    if (automated) {
      console.log(`Contact submission dropped (${automated}) from ${ip}`);
      return NextResponse.json({
        success: true,
        message: 'Your request has been submitted successfully. We will contact you soon.',
      });
    }

    // Sanitize all input fields
    const sanitizedData = {
      name: sanitizeInput(body.name),
      email: sanitizeInput(body.email),
      phone: sanitizeInput(body.phone || ''),
      company: sanitizeInput(body.company || ''),
      role: sanitizeInput(body.role || ''),
      submittedAt: new Date().toISOString(),
      source: 'Contact form',
      ip: ip
    };

    // Send email directly via SMTP
    const transporter = createTransporter();

    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'info@allostasis.ai',
          to: process.env.SMTP_TO || 'info@allostasis.ai',
          replyTo: sanitizedData.email,
          subject: `Contact request from ${sanitizedData.name}`,
          text: `New contact request

CONTACT INFORMATION
Name: ${sanitizedData.name}
Email: ${sanitizedData.email}
Phone: ${sanitizedData.phone || 'Not specified'}
Company: ${sanitizedData.company || 'Not specified'}
Role: ${sanitizedData.role || 'Not specified'}

METADATA
Submitted: ${sanitizedData.submittedAt}
IP Address: ${sanitizedData.ip}
Source: ${sanitizedData.source}

---
RAW JSON DATA
${JSON.stringify(sanitizedData, null, 2)}`,
          html: `
            <h2>New contact request</h2>
            <h3>Contact Information</h3>
            <ul>
              <li><strong>Name:</strong> ${sanitizedData.name}</li>
              <li><strong>Email:</strong> ${sanitizedData.email}</li>
              <li><strong>Phone:</strong> ${sanitizedData.phone || 'Not specified'}</li>
              <li><strong>Company:</strong> ${sanitizedData.company || 'Not specified'}</li>
              <li><strong>Role:</strong> ${sanitizedData.role || 'Not specified'}</li>
            </ul>

            <h3>Metadata</h3>
            <ul>
              <li><strong>Submitted:</strong> ${sanitizedData.submittedAt}</li>
              <li><strong>IP Address:</strong> ${sanitizedData.ip}</li>
              <li><strong>Source:</strong> ${sanitizedData.source}</li>
            </ul>

            <hr>
            <h3>Raw JSON Data</h3>
            <pre style="background: #f4f4f4; padding: 10px; border-radius: 5px;">
${JSON.stringify(sanitizedData, null, 2)}
            </pre>
          `
        });

        // Send confirmation email to the submitter
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'info@allostasis.ai',
          to: sanitizedData.email,
          subject: 'Thank you for your interest in Allostasis AI',
          text: `Dear ${sanitizedData.name},

Thank you for reaching out. We've received your request and will review it carefully.

We typically respond within 24-48 hours. If your request is urgent, please don't hesitate to follow up.

Best regards,
The Allostasis AI Team

---
This is an automated confirmation. Your data is handled securely and will only be used to respond to your inquiry.`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #1a1a1a;">Thank you for your interest in Allostasis AI</h2>

              <p>Dear ${sanitizedData.name},</p>

              <p>Thank you for reaching out. We've received your request and will review it carefully.</p>

              <p>We typically respond within 24-48 hours. If your request is urgent, please don't hesitate to follow up.</p>

              <p style="margin-top: 30px;">Best regards,<br>
              <strong>The Allostasis AI Team</strong></p>

              <hr style="margin-top: 40px; border: none; border-top: 1px solid #e0e0e0;">

              <p style="font-size: 12px; color: #666; margin-top: 20px;">
                This is an automated confirmation. Your data is handled securely and will only be used to respond to your inquiry.
              </p>
            </div>
          `
        });

        console.log('Emails sent successfully via SMTP (admin + confirmation)');
      } catch (emailError) {
        console.error('SMTP email sending failed:', emailError);
        // Don't fail the request if email fails - you might want to queue it for retry
      }
    } else {
      // Log for development when no SMTP is configured
      console.log('Emails would be sent (no SMTP configured):');
      console.log('1. Admin notification to:', process.env.SMTP_TO || 'info@allostasis.ai');
      console.log('2. Confirmation email to:', sanitizedData.email);
      console.log('Form data:', sanitizedData);
    }

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Your request has been submitted successfully. We will contact you soon.',
      emailSent: !!process.env.SMTP_HOST, // Indicates if emails were actually sent
      // Don't return sensitive data in production
      data: process.env.NODE_ENV === 'development' ? sanitizedData : undefined
    });

  } catch (error) {
    console.error('Contact form error:', error);

    return NextResponse.json(
      { error: 'An error occurred while processing your request' },
      { status: 500 }
    );
  }
}
