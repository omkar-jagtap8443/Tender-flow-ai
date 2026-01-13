const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema({
  tenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: true
  },
  bidderOrgId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED'],
    default: 'DRAFT'
  },
  submittedAt: {
    type: Date
  },
  overallScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Indexes
proposalSchema.index({ tenderId: 1, bidderOrgId: 1 });
proposalSchema.index({ bidderOrgId: 1, createdAt: -1 });
proposalSchema.index({ status: 1 });

module.exports = mongoose.model('Proposal', proposalSchema);
