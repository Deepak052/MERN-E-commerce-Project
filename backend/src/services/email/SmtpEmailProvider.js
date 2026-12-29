import nodemailer from 'nodemailer';
import { EmailProvider } from './EmailProvider.js';

export class SmtpEmailProvider extends EmailProvider {
  constructor() {
    super();
    this.transporter = null;
  }

  getTransporter() {
    if (this.transporter) return this.transporter;

    // 1. Prefer explicit SMTP_* configuration
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (smtpHost && smtpUser && smtpPass) {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      return this.transporter;
    }

    // 2. Fallback to EMAIL_USER / EMAIL_PASS (Gmail) when not a placeholder
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;
    if (emailUser && emailPass && emailUser !== 'your_email@gmail.com') {
      this.transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });
      return this.transporter;
    }

    // 3. Development fallback: mock JSON transport
    console.warn('⚠️ SMTP/EMAIL credentials not configured. Defaulting to Nodemailer JSON mock transporter.');
    this.transporter = nodemailer.createTransport({
      jsonTransport: true,
    });
    return this.transporter;
  }

  async sendMail({ to, subject, text, html }) {
    const transporter = this.getTransporter();
    const fromAddress =
      process.env.SMTP_FROM ||
      process.env.SMTP_USER ||
      (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_email@gmail.com'
        ? process.env.EMAIL_USER
        : 'no-reply@shopsphere.com');

    try {
      const info = await transporter.sendMail({
        from: `"ShopSphere Platform" <${fromAddress}>`,
        to,
        subject,
        text,
        html,
      });

      console.log(`✉️ Email successfully dispatched to ${to} (Message ID: ${info.messageId || 'MOCK_ID'})`);

      if (transporter.options.jsonTransport) {
        console.log(`[MOCK-EMAIL] Sent payload:`, JSON.stringify(info.message, null, 2));
      }

      return true;
    } catch (error) {
      console.error(`❌ Email dispatch failed to ${to}:`, error.message);
      return false;
    }
  }
}
