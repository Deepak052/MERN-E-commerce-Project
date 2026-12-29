import { DummySmsProvider } from './DummySmsProvider.js';

// Instantiate and export the default platform SMS provider (pluggable seam)
const defaultSmsProvider = new DummySmsProvider();

export default defaultSmsProvider;
