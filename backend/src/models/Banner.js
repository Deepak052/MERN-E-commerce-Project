import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    image: {
      type: String, // Image URL/string
      required: true,
    },
    title: {
      type: String,
      trim: true,
    },
    link: {
      type: String,
      required: true,
    },
    position: {
      type: String, // e.g. 'hero', 'sidebar', 'footer'
      default: 'hero',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Banner = mongoose.model('Banner', bannerSchema);
export default Banner;
