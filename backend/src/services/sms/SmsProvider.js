/**
 * Abstract class representing the SMS Provider contract.
 * Any SMS provider (Dummy, Twilio, SNS) must implement this interface.
 */
export class SmsProvider {
  /**
   * Send an SMS message
   * @param {Object} options - SMS options
   * @param {string} options.to - Recipient phone number
   * @param {string} options.message - Text message content
   * @returns {Promise<boolean>} Resolves to true if successful, false otherwise
   */
  async sendSms({ to, message }) {
    throw new Error('Method sendSms() must be implemented.');
  }
}
