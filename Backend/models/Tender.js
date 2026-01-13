const mongoose = require('mongoose');

const tenderSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  status: {
    type: String,
    enum: ['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED'],
    default: 'DRAFT'
  },
  publishedAt: {
    type: Date
  },
  closedAt: {
    type: Date
  },
  estimatedValue: {
    type: String
  },
  tags: [{
    type: String
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes for performance
tenderSchema.index({ status: 1, publishedAt: -1 });
tenderSchema.index({ organizationId: 1, status: 1 });
tenderSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Tender', tenderSchema);
