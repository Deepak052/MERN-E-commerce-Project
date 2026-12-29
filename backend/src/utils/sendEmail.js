import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"ShopSphere" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  };

  await transporter.sendMail(mailOptions);
};

export const sendOrderConfirmationEmail = async ({ user, order }) => {
  const itemsHtml = order.orderItems
    .map(
      (item) => `
      <tr>
        <td style="padding:8px;border:1px solid #e5e7eb;">${item.name}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;text-align:center;">${item.quantity}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">$${item.price.toFixed(2)}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family:Arial,sans-serif;background:#f9fafb;padding:20px;">
      <div style="max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.08);">
        <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:28px;">🛍️ ShopSphere</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;">Order Confirmation</p>
        </div>
        <div style="padding:32px;">
          <p style="color:#374151;font-size:16px;">Hi <strong>${user.name}</strong>,</p>
          <p style="color:#6b7280;">Thank you for your order! We're getting it ready for you.</p>
          
          <div style="background:#f3f4f6;border-radius:8px;padding:16px;margin:20px 0;">
            <p style="margin:0;color:#374151;"><strong>Order ID:</strong> <span style="color:#6366f1;">${order._id}</span></p>
          </div>

          <h3 style="color:#111827;">Order Summary</h3>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f3f4f6;">
                <th style="padding:10px;border:1px solid #e5e7eb;text-align:left;">Product</th>
                <th style="padding:10px;border:1px solid #e5e7eb;text-align:center;">Qty</th>
                <th style="padding:10px;border:1px solid #e5e7eb;text-align:right;">Price</th>
                <th style="padding:10px;border:1px solid #e5e7eb;text-align:right;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          
          <div style="text-align:right;margin-top:16px;">
            <p style="font-size:18px;font-weight:bold;color:#111827;">Total: $${order.totalPrice.toFixed(2)}</p>
          </div>

          <h3 style="color:#111827;">Delivery Address</h3>
          <div style="background:#f3f4f6;border-radius:8px;padding:16px;">
            <p style="margin:0;color:#374151;">${order.shippingAddress.fullName}<br/>
            ${order.shippingAddress.address}<br/>
            ${order.shippingAddress.city}, ${order.shippingAddress.postalCode}<br/>
            ${order.shippingAddress.country}</p>
          </div>

          <p style="color:#6b7280;margin-top:24px;">If you have any questions, reply to this email or contact our support team.</p>
          <p style="color:#6b7280;">Thank you for shopping with ShopSphere! 🎉</p>
        </div>
        <div style="background:#f3f4f6;padding:16px;text-align:center;">
          <p style="color:#9ca3af;font-size:12px;margin:0;">© 2024 ShopSphere. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  await sendEmail({
    to: user.email,
    subject: 'Your ShopSphere Order Confirmation',
    html,
  });
};

export default sendEmail;
