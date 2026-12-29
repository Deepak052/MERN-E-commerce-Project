import mongoose from 'mongoose';

const eventLogSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
    },
    processedAt: {
      type: Date,
      default: Date.now,
      index: { expires: '30d' }, // Automatically prune processed event logs after 30 days
    },
  },
  { timestamps: true }
);

const EventLog = mongoose.model('EventLog', eventLogSchema);
export default EventLog;
