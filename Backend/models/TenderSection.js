const mongoose = require('mongoose');

const tenderSectionSchema = new mongoose.Schema({
  tenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tender',
    required: true
  },
  sectionName: {
    type: String,
    required: true,
    trim: true
  },
  sectionOrder: {
    type: Number,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  keyPoints: [{
    type: String
  }],
  complexity: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Very High'],
    default: 'Medium'
  }
}, {
  timestamps: true
});

// Indexes
tenderSectionSchema.index({ tenderId: 1, sectionOrder: 1 });

module.exports = mongoose.model('TenderSection', tenderSectionSchema);
