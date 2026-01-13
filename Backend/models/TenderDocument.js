const mongoose = require('mongoose');

const tenderDocumentSchema = new mongoose.Schema({
  tenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['PDF', 'DOCX', 'TXT', 'OTHER'],
    default: 'PDF'
  },
  fileSize: {
    type: Number
  },
  fileUrl: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
tenderDocumentSchema.index({ tenderId: 1 });

module.exports = mongoose.model('TenderDocument', tenderDocumentSchema);
