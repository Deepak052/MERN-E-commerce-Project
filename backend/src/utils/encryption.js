import crypto from 'crypto';

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

// Derives a 32-byte key from ENCRYPTION_KEY env variable or a local development fallback
const getSecretKey = () => {
  const secret = process.env.ENCRYPTION_KEY || 'shopsphere_super_secret_encryption_key_32_bytes_long!!';
  return crypto.createHash('sha256').update(secret).digest();
};

/**
 * Encrypt a plain-text string
 */
export const encrypt = (text) => {
  if (!text) return '';
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getSecretKey(), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
};

/**
 * Decrypt a cipher-text string
 */
export const decrypt = (text) => {
  if (!text) return '';
  try {
    const parts = text.split(':');
    if (parts.length !== 2) return text; // Fallback if string is not encrypted (legacy migration compatibility)
    
    const iv = Buffer.from(parts[0], 'hex');
    const encryptedText = Buffer.from(parts[1], 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, getSecretKey(), iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('❌ Decryption failure:', error.message);
    return '';
  }
};
