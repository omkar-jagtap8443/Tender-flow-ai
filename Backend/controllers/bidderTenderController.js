const Tender = require('../models/Tender');
const TenderSection = require('../models/TenderSection');
const TenderDocument = require('../models/TenderDocument');
const Chunk = require('../models/Chunk');
const Organization = require('../models/Organization');
const Proposal = require('../models/Proposal');
const mongoose = require('mongoose');
const aiService = require('../services/aiService');

exports.discoverTenders = async (req, res, next) => {
  try {
    const { 
      search, 
      industryDomain, 
      page = 1, 
      limit = 12,
      sortBy = 'publishedAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { status: 'PUBLISHED' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (industryDomain) {
      const orgs = await Organization.find({ 
        industryDomain: { $regex: industryDomain, $options: 'i' }
      });
      query.organizationId = { $in: orgs.map(o => o._id) };
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute with pagination
    const tenders = await Tender.find(query)
      .populate('organizationId', 'organizationName industryDomain')
      .sort(sortOptions)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    // Enrich with metadata
    const enrichedTenders = await Promise.all(
      tenders.map(async (tender) => {
        const sectionCount = await TenderSection.countDocuments({ tenderId: tender._id });
        const proposalCount = await Proposal.countDocuments({ 
          tenderId: tender._id 
        });

        return {
          ...tender,
          sectionCount,
          proposalCount,
          daysRemaining: tender.closedAt 
            ? Math.ceil((new Date(tender.closedAt) - new Date()) / (1000 * 60 * 60 * 24))
            : null
        };
      })
    );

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
    next(error);
  }
};

exports.getTenderFullDetails = async (req, res, next) => {
  try {
    const tender = await Tender.findById(req.params.id)
      .populate('organizationId')
      .populate('createdBy', 'name email')
      .lean();

    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    if (tender.status !== 'PUBLISHED') {
      return res.status(403).json({ 
        success: false, 
        message: 'Tender not available for viewing' 
      });
    }

    // Get all sections
    const sections = await TenderSection.find({ tenderId: tender._id })
      .sort({ sectionOrder: 1 })
      .lean();

    // Get document metadata
    const documents = await TenderDocument.find({ tenderId: tender._id })
      .select('-chunks')
      .lean();

    // Check if bidder already has a proposal
    const existingProposal = await Proposal.findOne({
      tenderId: tender._id,
      bidderOrgId: req.organizationId
    });

    res.json({
      success: true,
      data: {
        tender: {
          ...tender,
          totalSections: sections.length,
          hasDocuments: documents.length > 0
        },
        sections,
        documents,
        existingProposal: existingProposal ? {
          id: existingProposal._id,
          status: existingProposal.status
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.analyzeTenderWithAI = async (req, res, next) => {
  try {
    const { tenderId, question, sectionId } = req.body;

    const tender = await Tender.findById(tenderId).populate('organizationId');
    
    if (!tender || tender.status !== 'PUBLISHED') {
      return res.status(404).json({ success: false, message: 'Tender not available' });
    }

    let context = {
      title: tender.title,
      description: tender.description,
      industry: tender.organizationId.industryDomain
    };

    // If specific section requested
    if (sectionId) {
      const section = await TenderSection.findById(sectionId);
      if (section) {
        context.sectionName = section.sectionName;
        context.sectionContent = section.content;
      }
    } else {
      // Get all sections
      const sections = await TenderSection.find({ tenderId }).lean();
      context.sections = sections.map(s => ({
        name: s.sectionName,
        content: s.content.substring(0, 500) // Truncate for context
      }));
    }

    // Use AI to answer question about tender
    const response = await aiService.analyzeQuestion(context, question);

    res.json({
      success: true,
      data: {
        question,
        answer: response.answer,
        confidence: response.confidence,
        context: sectionId ? 'section-specific' : 'full-tender'
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.searchTenderContent = async (req, res, next) => {
  try {
    const { tenderId, query } = req.body;

    // Get all sections for the tender
    const sections = await TenderSection.find({ tenderId }).lean();

    if (!sections || sections.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'No content available for search' 
      });
    }

    // Simple text search in sections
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
    next(error);
  }
};
