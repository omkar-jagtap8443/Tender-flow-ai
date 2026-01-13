// backend/src/models/optimizedSchemas.js
// Add indexes for performance
const mongoose = require('mongoose');

// Compound indexes for common queries
mongoose.model('Tender').collection.createIndex(
  { organizationId: 1, status: 1, publishedAt: -1 }
);

mongoose.model('Tender').collection.createIndex(
  { status: 1, closedAt: 1 }
);

mongoose.model('TenderSection').collection.createIndex(
  { tenderId: 1, sectionOrder: 1 }
);

mongoose.model('Proposal').collection.createIndex(
  { tenderId: 1, bidderOrgId: 1, status: 1 }
);

mongoose.model('Proposal').collection.createIndex(
  { bidderOrgId: 1, createdAt: -1 }
);

mongoose.model('ProposalSection').collection.createIndex(
  { proposalId: 1, complianceStatus: 1 }
);

mongoose.model('Chunk').collection.createIndex(
  { documentId: 1, 'metadata.page': 1 }
);

// Text search indexes
mongoose.model('Tender').collection.createIndex(
  { title: 'text', description: 'text' }
);
