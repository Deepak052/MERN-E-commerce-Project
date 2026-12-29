/**
 * Abstract class representing the Email Provider contract.
 * Any email dispatcher (SMTP, SendGrid, SES) must implement this interface.
 */
export class EmailProvider {
  /**
   * Send an email message
   * @param {Object} options - Email options
   * @param {string} options.to - Recipient email address
   * @param {string} options.subject - Email subject
   * @param {string} [options.text] - Plain text content
   * @param {string} [options.html] - HTML content
   * @returns {Promise<boolean>} Resolves to true if successful, false otherwise
   */
  async sendMail({ to, subject, text, html }) {
    throw new Error('Method sendMail() must be implemented.');
  }
}
