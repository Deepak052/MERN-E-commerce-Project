import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    storeName: {
      type: String,
      required: true,
      default: 'ShopSphere Store',
    },
    logo: {
      type: String,
    },
    contactEmail: {
      type: String,
      default: 'support@shopsphere.com',
    },
    contactPhone: {
      type: String,
    },
    address: {
      type: String,
    },
    socialLinks: {
      facebook: String,
      instagram: String,
      twitter: String,
    },
    razorpayKeyId: {
      type: String,
      trim: true,
    },
    razorpayKeySecretEncrypted: {
      type: String,
      trim: true,
    },
    smsEnabled: {
      type: Boolean,
      default: false,
    },
    currency: {
      type: String,
      enum: ['INR'],
      default: 'INR',
    },
    taxPercentage: {
      type: Number,
      default: 18, // 18% standard GST
    },
    shippingFlatFee: {
      type: Number,
      default: 99,
    },
  },
  { timestamps: true }
);

const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);
export default StoreSettings;
