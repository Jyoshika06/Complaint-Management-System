const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    senderRole: {
      type: String,
      enum: ['USER', 'AGENT', 'ADMIN'],
      required: true
    },
    text: {
      type: String,
      required: true,
      maxlength: 2000
    },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

messageSchema.index({ complaint: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
