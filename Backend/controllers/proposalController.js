const Proposal = require('../models/Proposal');
const ProposalSection = require('../models/ProposalSection');
const Tender = require('../models/Tender');
const TenderSection = require('../models/TenderSection');
const aiService = require('../services/aiService');

exports.createProposal = async (req, res, next) => {
  try {
    const { tenderId } = req.body;

    // Verify tender exists and is published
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
      status: 'DRAFT'
    });

    // Get all tender sections and create corresponding proposal sections
    const tenderSections = await TenderSection.find({ tenderId })
      .sort({ sectionOrder: 1 });

    const proposalSections = await Promise.all(
      tenderSections.map(ts => 
        ProposalSection.create({
          proposalId: proposal._id,
          mappedTenderSectionId: ts._id,
          content: '',
          complianceStatus: 'MISSING',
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
    next(error);
  }
};

exports.getMyProposals = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { bidderOrgId: req.organizationId };
    if (status) query.status = status;

    const proposals = await Proposal.find(query)
      .populate('tenderId', 'title description status publishedAt')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .lean();

    // Enrich with section count and compliance summary
    const enrichedProposals = await Promise.all(
      proposals.map(async (proposal) => {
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
          sectionCount: sections.length,
          complianceSummary,
          overallComplianceScore: overallScore
        };
      })
    );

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
    next(error);
  }
};

exports.getProposalById = async (req, res, next) => {
  try {
    const proposal = await Proposal.findById(req.params.id)
      .populate('tenderId')
      .populate('bidderOrgId')
      .populate('createdBy', 'name email');

    if (!proposal) {
      return res.status(404).json({ success: false, message: 'Proposal not found' });
    }

    // Authorization check
    if (proposal.bidderOrgId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const sections = await ProposalSection.find({ proposalId: proposal._id })
      .populate('mappedTenderSectionId')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: {
        proposal,
        sections
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProposalSection = async (req, res, next) => {
  try {
    const { content, aiAssisted } = req.body;

    const section = await ProposalSection.findById(req.params.sectionId)
      .populate('proposalId');

    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    // Check if proposal is submitted
    if (section.proposalId.status === 'SUBMITTED') {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot edit submitted proposal' 
      });
    }

    section.content = content;
    if (aiAssisted !== undefined) section.aiAssisted = aiAssisted;
    await section.save();

    res.json({
      success: true,
      message: 'Section updated successfully',
      data: section
    });
  } catch (error) {
    next(error);
  }
};

exports.checkSectionCompliance = async (req, res, next) => {
  try {
    const section = await ProposalSection.findById(req.params.sectionId)
      .populate('mappedTenderSectionId');

    if (!section) {
      return res.status(404).json({ success: false, message: 'Section not found' });
    }

    const tenderRequirements = section.mappedTenderSectionId.content;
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
    next(error);
  }
};

exports.submitProposal = async (req, res, next) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({ success: false, message: 'Proposal not found' });
    }

    // Authorization check
    if (proposal.bidderOrgId.toString() !== req.organizationId.toString()) {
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
    next(error);
  }
};

exports.getProposalAnalytics = async (req, res, next) => {
  try {
    const totalProposals = await Proposal.countDocuments({ 
      bidderOrgId: req.organizationId 
    });

    const submittedProposals = await Proposal.countDocuments({ 
      bidderOrgId: req.organizationId,
      status: 'SUBMITTED'
    });

    const draftProposals = await Proposal.countDocuments({ 
      bidderOrgId: req.organizationId,
      status: 'DRAFT'
    });

    // Average compliance score
    const proposals = await Proposal.find({ 
      bidderOrgId: req.organizationId 
    }).lean();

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
    next(error);
  }
};
