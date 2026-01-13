const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  organizationName: {
    type: String,
    required: true,
    trim: true
  },
  organizationType: {
    type: String,
    enum: ['AUTHORITY', 'BIDDER'],
    default: 'AUTHORITY'
  },
  industryDomain: {
    type: String,
    required: true,
    enum: ['Government', 'Healthcare', 'Energy', 'Education', 'Transportation', 'Utilities', 'Technology', 'Other']
  },
  address: {
    type: String
  },
  contactEmail: {
    type: String,
    lowercase: true,
    trim: true
  },
  contactPhone: {
    type: String
  },
  website: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Organization', organizationSchema);
