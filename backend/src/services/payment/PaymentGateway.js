/**
 * Abstract class representing the Payment Gateway interface.
 * Any payment gateway implementation (Razorpay, Stripe) must implement this.
 */
export class PaymentGateway {
  /**
   * Create a checkout transaction order
   * @param {Object} options
   * @param {number} options.amount - Total amount in cents/subunit (e.g. paisa for INR)
   * @param {string} options.currency - Currency code (e.g. INR)
   * @param {string} options.receipt - Associated internal order ID
   * @param {Object} options.tenant - Active tenant context details
   * @returns {Promise<Object>} The gateway order payload
   */
  async createOrder({ amount, currency, receipt, tenant }) {
    throw new Error('Method createOrder() must be implemented.');
  }

  /**
   * Verify signature callback from client widget
   * @param {Object} options
   * @param {string} options.paymentId
   * @param {string} options.orderId
   * @param {string} options.signature
   * @param {Object} options.tenant
   * @returns {Promise<boolean>}
   */
  async verifySignature({ paymentId, orderId, signature, tenant }) {
    throw new Error('Method verifySignature() must be implemented.');
  }

  /**
   * Process refund request
   * @param {Object} options
   * @param {string} options.paymentId - External gateway transaction ID
   * @param {number} options.amount - Refund amount in currency subunit
   * @param {Object} options.tenant - Active tenant context details
   * @returns {Promise<Object>} Refund response logs
   */
  async refund({ paymentId, amount, tenant }) {
    throw new Error('Method refund() must be implemented.');
  }
}
