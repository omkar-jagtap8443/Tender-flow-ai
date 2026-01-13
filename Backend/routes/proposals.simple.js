const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const Tender = require('../models/Tender');
const TenderSection = require('../models/TenderSection');
const Proposal = require('../models/Proposal');
const ProposalSection = require('../models/ProposalSection');
const aiService = require('../services/aiService');

router.use(authMiddleware);

// Create proposal
router.post('/', roleCheck('BIDDER'), async (req, res) => {
  try {
    const { tenderId } = req.body;

    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }

    if (tender.status !== 'PUBLISHED') {
      return res.status(400).json({ success: false, message: 'Tender not available for proposals' });
    }

    // Check if proposal already exists
    const existingProposal = await Proposal.findOne({
      tenderId,
      bidderOrgId: req.organizationId
    });

    if (existingProposal) {
      return res.status(400).json({ 
        success: false, 
        message: 'Proposal already exists',
        data: { proposalId: existingProposal._id }
      });
    }

    // Create proposal
    const proposal = await Proposal.create({
      tenderId,
      bidderOrgId: req.organizationId,
      createdBy: req.userId,
      status: 'DRAFT',
      overallScore: 0
    });

    // Get all tender sections and create corresponding proposal sections
    const tenderSections = await TenderSection.find({ tenderId }).sort({ sectionOrder: 1 });

    const proposalSections = await Promise.all(
      tenderSections.map(ts => 
        ProposalSection.create({
          proposalId: proposal._id,
          mappedTenderSectionId: ts._id,
          content: '',
          complianceStatus: 'MISSING',
          complianceScore: 0,
          aiAssisted: false
        })
      )
    );

    res.status(201).json({
      success: true,
      message: 'Proposal created successfully',
      data: {
        proposal,
        sections: proposalSections
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get my proposals
router.get('/my-proposals', roleCheck('BIDDER'), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = { bidderOrgId: req.organizationId };
    
    if (status) {
      query.status = status;
    }

    const proposals = await Proposal.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    // Enrich with section count and compliance summary
    const enrichedProposals = await Promise.all(proposals.map(async proposal => {
      const tender = await Tender.findById(proposal.tenderId);
      const sections = await ProposalSection.find({ proposalId: proposal._id });
      
      const complianceSummary = {
        total: sections.length,
        compliant: sections.filter(s => s.complianceStatus === 'COMPLIANT').length,
        partial: sections.filter(s => s.complianceStatus === 'PARTIAL').length,
        missing: sections.filter(s => s.complianceStatus === 'MISSING').length
      };

      const overallScore = sections.length > 0 
        ? Math.round(
            ((complianceSummary.compliant * 100 + complianceSummary.partial * 50) / 
            (sections.length * 100)) * 100
          )
        : 0;

      return {
        ...proposal,
        tenderId: {
          _id: tender._id,
          title: tender.title,
          description: tender.description,
          status: tender.status,
          publishedAt: tender.publishedAt
        },
        sectionCount: sections.length,
        complianceSummary,
        overallComplianceScore: overallScore
      };
    }));

    const total = await Proposal.countDocuments(query);

    res.json({
      success: true,
      data: {
        proposals: enrichedProposals,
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

// Get proposal by ID
router.get('/:id', roleCheck('BIDDER'), async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({ success: false, message: 'Proposal not found' });
    }

    // Authorization check
    if (!proposal.bidderOrgId.equals(req.organizationId)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const tender = await Tender.findById(proposal.tenderId);
    const sections = await ProposalSection.find({ proposalId: proposal._id });

    // Enrich sections with tender section info
    const tenderSections = await TenderSection.find({ tenderId: tender._id });
    const enrichedSections = sections.map(section => {
      const tenderSection = tenderSections.find(ts => ts._id.equals(section.mappedTenderSectionId));
      
      return {
        ...section.toObject(),
        tenderSectionName: tenderSection?.sectionName,
        tenderSectionContent: tenderSection?.content
      };
    });

    res.json({
      success: true,
      data: {
        proposal: {
          ...proposal.toObject(),
          tenderId: tender
        },
        sections: enrichedSections
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update proposal section
router.put('/sections/:sectionId', roleCheck('BIDDER'), async (req, res) => {
  try {
    const { content, aiAssisted } = req.body;

    const section = await ProposalSection.findById(req.params.sectionId);

    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    const proposal = await Proposal.findById(section.proposalId);

    if (proposal.status === 'SUBMITTED') {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot edit submitted proposal' 
      });
    }

    if (content !== undefined) section.content = content;
    if (aiAssisted !== undefined) section.aiAssisted = aiAssisted;
    
    await section.save();

    res.json({
      success: true,
      message: 'Section updated successfully',
      data: section
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Check section compliance
router.post('/sections/:sectionId/check-compliance', roleCheck('BIDDER'), async (req, res) => {
  try {
    const section = await ProposalSection.findById(req.params.sectionId);

    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    const proposal = await Proposal.findById(section.proposalId);
    const tender = await Tender.findById(proposal.tenderId);
    const tenderSection = await TenderSection.findById(section.mappedTenderSectionId);

    const tenderRequirements = tenderSection.content;
    const proposalContent = section.content;

    // Use AI to check compliance
    const complianceResult = await aiService.checkCompliance(
      tenderRequirements,
      proposalContent
    );

    // Update section with compliance result
    section.complianceStatus = complianceResult.status;
    section.complianceScore = complianceResult.score;
    section.lastChecked = new Date();
    await section.save();

    res.json({
      success: true,
      data: complianceResult
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Submit proposal
router.post('/:id/submit', roleCheck('BIDDER'), async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({ success: false, message: 'Proposal not found' });
    }

    // Authorization check
    if (!proposal.bidderOrgId.equals(req.organizationId)) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (proposal.status === 'SUBMITTED') {
      return res.status(400).json({ 
        success: false, 
        message: 'Proposal already submitted' 
      });
    }

    // Check if all sections have content
    const sections = await ProposalSection.find({ proposalId: proposal._id });
    const emptySections = sections.filter(s => !s.content || s.content.trim().length < 50);

    if (emptySections.length > 0) {
      return res.status(400).json({
        success: false,
        message: `${emptySections.length} section(s) need content before submission`,
        data: { emptySections: emptySections.length }
      });
    }

    // Update proposal status
    proposal.status = 'SUBMITTED';
    proposal.submittedAt = new Date();
    await proposal.save();

    res.json({
      success: true,
      message: 'Proposal submitted successfully',
      data: proposal
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get proposal analytics
router.get('/analytics', roleCheck('BIDDER'), async (req, res) => {
  try {
    const proposals = await Proposal.find({ bidderOrgId: req.organizationId });

    const totalProposals = proposals.length;
    const submittedProposals = proposals.filter(p => p.status === 'SUBMITTED').length;
    const draftProposals = proposals.filter(p => p.status === 'DRAFT').length;

    // Average compliance score
    let totalComplianceScore = 0;
    for (const proposal of proposals) {
      const sections = await ProposalSection.find({ proposalId: proposal._id });
      const compliant = sections.filter(s => s.complianceStatus === 'COMPLIANT').length;
      const partial = sections.filter(s => s.complianceStatus === 'PARTIAL').length;
      const score = sections.length > 0 
        ? ((compliant * 100 + partial * 50) / (sections.length * 100)) * 100
        : 0;
      totalComplianceScore += score;
    }

    const avgComplianceScore = proposals.length > 0 
      ? Math.round(totalComplianceScore / proposals.length)
      : 0;

    res.json({
      success: true,
      data: {
        totalProposals,
        submittedProposals,
        draftProposals,
        avgComplianceScore,
        submissionRate: totalProposals > 0 
          ? Math.round((submittedProposals / totalProposals) * 100)
          : 0
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
