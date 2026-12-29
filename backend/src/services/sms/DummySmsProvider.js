import { SmsProvider } from './SmsProvider.js';

export class DummySmsProvider extends SmsProvider {
  async sendSms({ to, message }) {
    console.log(`💬 [DUMMY-SMS-GATEWAY] Sending message to ${to}: "${message}"`);
    // Logs simulated successful SMS delivery
    return true;
  }
}
