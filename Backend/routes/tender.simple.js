const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Tender = require('../models/Tender');
const TenderSection = require('../models/TenderSection');
const Organization = require('../models/Organization');
const Proposal = require('../models/Proposal');
const aiService = require('../services/aiService');

// Apply auth middleware to all routes
router.use(authMiddleware);

// Discover tenders
router.get('/discover', roleCheck('BIDDER'), async (req, res) => {
  try {
    const { 
      search, 
      industryDomain, 
      page = 1, 
      limit = 12 
    } = req.query;

    let query = { status: 'PUBLISHED' };

    // Filter by search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    let tenders = await Tender.find(query)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    // Filter by industry if needed
    if (industryDomain) {
      const orgIds = await Organization.find({ 
        industryDomain: { $regex: industryDomain, $options: 'i' } 
      }).distinct('_id');
      tenders = tenders.filter(t => orgIds.some(id => id.equals(t.organizationId)));
    }

    // Enrich with metadata
    const enrichedTenders = await Promise.all(tenders.map(async tender => {
      const org = await Organization.findById(tender.organizationId);
      const sections = await TenderSection.find({ tenderId: tender._id });
      const proposals = await Proposal.find({ tenderId: tender._id });

      return {
        id: tender._id,
        title: tender.title,
        description: tender.description,
        organization: { 
          name: org?.organizationName, 
          industryDomain: org?.industryDomain 
        },
        publishedAt: tender.publishedAt,
        closedAt: tender.closedAt,
        sectionCount: sections.length,
        proposalCount: proposals.length,
        daysRemaining: tender.closedAt 
          ? Math.ceil((new Date(tender.closedAt) - new Date()) / (1000 * 60 * 60 * 24))
          : null,
        estimatedValue: tender.estimatedValue,
        tags: tender.tags
      };
    }));

    const total = await Tender.countDocuments(query);

    res.json({
      success: true,
      data: {
        tenders: enrichedTenders,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get tender full details
router.get('/:id/full-details', roleCheck('BIDDER'), async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    if (tender.status !== 'PUBLISHED') {
      return res.status(403).json({ 
        success: false, 
        message: 'Tender not available for viewing' 
      });
    }

    const org = await Organization.findById(tender.organizationId);
    const sections = await TenderSection.find({ tenderId: tender._id }).sort({ sectionOrder: 1 });
    const existingProposal = await Proposal.findOne({ 
      tenderId: tender._id,
      organizationId: req.organizationId
    });

    res.json({
      success: true,
      data: {
        tender: {
          id: tender._id,
          title: tender.title,
          description: tender.description,
          organization: org,
          status: tender.status,
          publishedAt: tender.publishedAt,
          closedAt: tender.closedAt,
          estimatedValue: tender.estimatedValue,
          tags: tender.tags,
          totalSections: sections.length
        },
        sections: sections.map(s => ({
          id: s._id,
          sectionName: s.sectionName,
          sectionOrder: s.sectionOrder,
          content: s.content,
          keyPoints: s.keyPoints,
          complexity: s.complexity
        })),
        existingProposal: existingProposal ? {
          id: existingProposal._id,
          status: existingProposal.status
        } : null
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Analyze tender with AI
router.post('/analyze', roleCheck('BIDDER'), async (req, res) => {
  try {
    const { tenderId, question, sectionId } = req.body;

    const tender = await Tender.findById(tenderId);
    
    if (!tender || tender.status !== 'PUBLISHED') {
      return res.status(404).json({ success: false, message: 'Tender not available' });
    }

    const org = await Organization.findById(tender.organizationId);
    let context = {
      title: tender.title,
      description: tender.description,
      industry: org?.industryDomain
    };

    // If specific section requested
    if (sectionId) {
      const section = await TenderSection.findById(sectionId);
      if (section) {
        context.sectionName = section.sectionName;
        context.sectionContent = section.content;
      }
    } else {
      const sections = await TenderSection.find({ tenderId });
      context.sections = sections.map(s => ({
        name: s.sectionName,
        content: s.content.substring(0, 500)
      }));
    }

    const response = await aiService.analyzeQuestion(context, question);

    res.json({
      success: true,
      data: {
        source: response.source,
        question,
        answer: response.answer,
        confidence: response.confidence,
        context: sectionId ? 'section-specific' : 'full-tender'
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Search tender content
router.post('/search-content', roleCheck('BIDDER'), async (req, res) => {
  try {
    const { tenderId, query } = req.body;

    const sections = await TenderSection.find({ tenderId });

    if (!sections || sections.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'No content available for search' 
      });
    }

    const results = sections.filter(section =>
      section.content.toLowerCase().includes(query.toLowerCase()) ||
      section.sectionName.toLowerCase().includes(query.toLowerCase())
    ).map(section => ({
      sectionId: section._id,
      sectionName: section.sectionName,
      excerpt: section.content.substring(0, 200) + '...',
      relevance: 'high'
    }));

    res.json({
      success: true,
      data: {
        query,
        results,
        totalResults: results.length
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
