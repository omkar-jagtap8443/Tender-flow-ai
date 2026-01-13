const mongoose = require('mongoose');

const chunkSchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TenderDocument',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  chunkIndex: {
    type: Number,
    required: true
  },
  metadata: {
    page: Number,
    section: String
  }
}, {
  timestamps: true
});

// Indexes
chunkSchema.index({ documentId: 1, chunkIndex: 1 });

module.exports = mongoose.model('Chunk', chunkSchema);
