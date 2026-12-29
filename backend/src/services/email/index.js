import { SmtpEmailProvider } from './SmtpEmailProvider.js';

// Instantiate and export the default platform email provider (fully swappable at call sites)
const defaultEmailProvider = new SmtpEmailProvider();

export default defaultEmailProvider;
