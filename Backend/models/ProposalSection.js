const mongoose = require('mongoose');

const proposalSectionSchema = new mongoose.Schema({
  proposalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proposal',
    required: true
  },
  mappedTenderSectionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TenderSection',
    required: true
  },
  content: {
    type: String,
    default: ''
  },
  complianceStatus: {
    type: String,
    enum: ['MISSING', 'PARTIAL', 'COMPLIANT'],
    default: 'MISSING'
  },
  complianceScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  aiAssisted: {
    type: Boolean,
    default: false
  },
  lastChecked: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
proposalSectionSchema.index({ proposalId: 1 });
proposalSectionSchema.index({ complianceStatus: 1 });

module.exports = mongoose.model('ProposalSection', proposalSectionSchema);
