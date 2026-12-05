const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    targetAudience: { type: String, enum: ['All', 'Student', 'Faculty'], default: 'All' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
  },
  { timestamps: true }
);

noticeSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notice', noticeSchema);