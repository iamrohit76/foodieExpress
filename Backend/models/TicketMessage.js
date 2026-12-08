import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      maxlength: 120,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },
    size: {
      type: Number,
      required: true,
      max: 2 * 1024 * 1024,
    },
    data: {
      type: String,
      required: true,
      select: false,
    },
  },
  { _id: false }
);

const ticketMessageSchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SupportTicket",
      required: true,
      index: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    senderRole: {
      type: String,
      enum: ["customer", "admin"],
      required: true,
    },
    senderName: {
      type: String,
      required: true,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    isInternal: {
      type: Boolean,
      default: false,
      index: true,
    },
    attachment: {
      type: attachmentSchema,
      default: null,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ticketMessageSchema.index({ ticketId: 1, createdAt: 1 });

const TicketMessage = mongoose.model("TicketMessage", ticketMessageSchema);

export default TicketMessage;
