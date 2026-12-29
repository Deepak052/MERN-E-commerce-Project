import mongoose from 'mongoose';

const attributeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Attribute name is required'],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['text', 'select', 'multiselect', 'color', 'boolean'],
      default: 'text',
    },
    options: {
      type: [String], // Eligible values for select/multiselect type
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Attribute = mongoose.model('Attribute', attributeSchema);
export default Attribute;
