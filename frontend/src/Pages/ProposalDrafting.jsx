import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import ProposalHeader from '../components/ProposalDrafting/ProposalHeader';
import SectionList from '../components/ProposalDrafting/SectionList';
import ContentEditor from '../components/ProposalDrafting/ContentEditor';
import ComplianceDetails from '../components/ProposalDrafting/ComplianceDetails';
import ProposalAIAssistant from '../components/ProposalDrafting/ProposalAIAssistant';
import SubmitModal from '../components/ProposalDrafting/SubmitModal';

export function ProposalDraftingComplete() {
  const { proposalId } = useParams();
  const [searchParams] = useSearchParams();
  const tenderId = searchParams.get('tenderId');

  // State Management
  const [proposal, setProposal] = useState({
    id: proposalId,
    tenderId: tenderId || 'TND-001',
    tenderTitle: 'Smart City Infrastructure Modernization',
    status: 'DRAFT',
    overallScore: 65,
    lastSaved: new Date()
  });

  const [proposalSections, setProposalSections] = useState([
    {
      id: 1,
      name: 'Executive Summary',
      tenderSectionName: 'Executive Summary',
      content: 'TechVision Systems proposes a comprehensive smart city solution leveraging our 8 years of IoT expertise and successful deployment of similar systems in 5 major cities...',
      complianceStatus: 'COMPLIANT',
      complianceScore: 92,
      wordCount: 450,
      aiAssisted: true,
      lastChecked: new Date()
    },
    {
      id: 2,
      name: 'Technical Approach',
      tenderSectionName: 'Technical Specifications',
      content: 'Our platform architecture utilizes a cloud-native design built on AWS infrastructure, ensuring 99.95% uptime through multi-region deployment and automated failover mechanisms...',
      complianceStatus: 'PARTIAL',
      complianceScore: 78,
      wordCount: 680,
      aiAssisted: true,
      lastChecked: new Date()
    },
    {
      id: 3,
      name: 'Project Timeline & Methodology',
      tenderSectionName: 'Scope of Work',
      content: 'We propose a phased implementation approach spanning 12 months, divided into four key phases: Planning & Design (3 months), Core Infrastructure (4 months)...',
      complianceStatus: 'PARTIAL',
      complianceScore: 71,
      wordCount: 520,
      aiAssisted: false,
      lastChecked: new Date()
    },
    {
      id: 4,
      name: 'Company Qualifications',
      tenderSectionName: 'Eligibility Criteria',
      content: '',
      complianceStatus: 'MISSING',
      complianceScore: 0,
      wordCount: 0,
      aiAssisted: false,
      lastChecked: null
    },
    {
      id: 5,
      name: 'Financial Proposal',
      tenderSectionName: 'Financial Requirements',
      content: '',
      complianceStatus: 'MISSING',
      complianceScore: 0,
      wordCount: 0,
      aiAssisted: false,
      lastChecked: null
    }
  ]);

  const [selectedSection, setSelectedSection] = useState(proposalSections[0]);
  const [aiLoading, setAiLoading] = useState(false);
  const [showComplianceDetails, setShowComplianceDetails] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Computed Values
  const complianceSummary = {
    total: proposalSections.length,
    compliant: proposalSections.filter(s => s.complianceStatus === 'COMPLIANT').length,
    partial: proposalSections.filter(s => s.complianceStatus === 'PARTIAL').length,
    missing: proposalSections.filter(s => s.complianceStatus === 'MISSING').length
  };

  const updateSectionContent = (content) => {
  // Handler Functions
    const updated = proposalSections.map(s =>
      s.id === selectedSection.id
        ? { ...s, content, wordCount: content.split(/\s+/).filter(w => w).length }
        : s
    );
    setProposalSections(updated);
    setSelectedSection({ ...selectedSection, content, wordCount: content.split(/\s+/).filter(w => w).length });
  };

  const checkCompliance = () => {
    setAiLoading(true);
    setTimeout(() => {
      const score = Math.floor(Math.random() * 30) + 70;
      const status = score >= 90 ? 'COMPLIANT' : score >= 60 ? 'PARTIAL' : 'MISSING';
      const updated = proposalSections.map(s =>
        s.id === selectedSection.id
          ? { ...s, complianceStatus: status, complianceScore: score, lastChecked: new Date() }
          : s
      );
      setProposalSections(updated);
      setSelectedSection({ ...selectedSection, complianceStatus: status, complianceScore: score });
      setAiLoading(false);
      setShowComplianceDetails(true);
    }, 2000);
  };

  const generateWithAI = () => {
    setAiLoading(true);
    setTimeout(() => {
      const aiContent = `${selectedSection.name} - AI Generated Content

Based on the tender requirements for "${selectedSection.tenderSectionName}", here is a comprehensive response:

Our organization brings significant relevant experience and capability to this project. We have successfully completed over 15 similar projects in the past 5 years, demonstrating our technical expertise and project management capabilities.

Key Highlights:
• Proven track record with government and municipal clients
• Team of 45+ certified professionals with relevant expertise
• ISO 9001 and ISO 27001 certifications maintained since 2018
• Average project success rate of 94% on-time, on-budget delivery
• Comprehensive risk management and quality assurance processes

Our approach emphasizes collaboration, transparency, and adherence to all specified requirements. We have carefully reviewed all technical specifications and confirm our full capability to meet and exceed the stated objectives.

[This section should be expanded with specific details about your organization, past projects, team qualifications, and how you specifically address each requirement in the tender section.]`;

      updateSectionContent(aiContent);
      const updated = proposalSections.map(s =>
        s.id === selectedSection.id ? { ...s, aiAssisted: true } : s
      );
      setProposalSections(updated);
      setAiLoading(false);
    }, 2500);
  };

  const handleSubmit = () => {
    if (complianceSummary.missing > 0) {
      alert('Please complete all sections before submitting');
      return;
    }
    setShowSubmitModal(true);
  };

  const confirmSubmit = () => {
    setProposal({ ...proposal, status: 'SUBMITTED' });
    setShowSubmitModal(false);
    alert('Proposal submitted successfully!');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLIANT': return 'bg-green-100 text-green-700 border-green-200';
      case 'PARTIAL': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'MISSING': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'COMPLIANT': return <CheckCircle className="w-5 h-5" />;
      case 'PARTIAL': return <AlertCircle className="w-5 h-5" />;
      case 'MISSING': return <XCircle className="w-5 h-5" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <ProposalHeader 
        proposal={proposal}
        complianceSummary={complianceSummary}
        handleSubmit={handleSubmit}
        handlePreview={() => setShowPreview(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <SectionList 
          proposalSections={proposalSections}
          selectedSection={selectedSection}
          setSelectedSection={setSelectedSection}
          getStatusColor={getStatusColor}
          getStatusIcon={getStatusIcon}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            <ContentEditor 
              selectedSection={selectedSection}
              proposal={proposal}
              updateSectionContent={updateSectionContent}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
            />
            
            <ComplianceDetails 
              selectedSection={selectedSection}
              showComplianceDetails={showComplianceDetails}
              setShowComplianceDetails={setShowComplianceDetails}
            />
          </div>
        </div>

        <ProposalAIAssistant 
          selectedSection={selectedSection}
          generateWithAI={generateWithAI}
          checkCompliance={checkCompliance}
          aiLoading={aiLoading}
          proposal={proposal}
        />
      </div>

      <SubmitModal 
        showSubmitModal={showSubmitModal}
        setShowSubmitModal={setShowSubmitModal}
        complianceSummary={complianceSummary}
        proposal={proposal}
        confirmSubmit={confirmSubmit}
      />

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b">
              <h2 className="text-lg sm:text-2xl font-bold text-slate-900">Proposal Preview</h2>
              <button 
                onClick={() => setShowPreview(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-50">
              <div className="bg-white rounded-lg shadow-sm p-4 sm:p-8 max-w-3xl mx-auto">
                {/* Cover Page */}
                <div className="text-center mb-8 sm:mb-12 pb-8 sm:pb-12 border-b-2">
                  <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 mb-2 sm:mb-4 line-clamp-3">{proposal.tenderTitle}</h1>
                  <p className="text-lg sm:text-xl text-slate-600 mb-4 sm:mb-8">Proposal Response</p>
                  <div className="space-y-1 sm:space-y-2 text-slate-700 text-sm sm:text-base">
                    <p><strong>Proposal ID:</strong> {proposal.id}</p>
                    <p><strong>Status:</strong> <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                      proposal.status === 'SUBMITTED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>{proposal.status}</span></p>
                    <p><strong>Date:</strong> {new Date(proposal.lastSaved).toLocaleDateString()}</p>
                    <p><strong>Overall Compliance:</strong> {proposal.overallScore}%</p>
                  </div>
                </div>

                {/* Table of Contents */}
                <div className="mb-8 sm:mb-12">
                  <h2 className="text-lg sm:text-2xl font-bold text-slate-900 mb-4 sm:mb-6">Table of Contents</h2>
                  <div className="space-y-1 sm:space-y-2">
                    {proposalSections.map((section, index) => (
                      <div key={section.id} className="flex justify-between items-center py-1.5 sm:py-2 border-b text-sm sm:text-base">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <span className="text-slate-500 font-medium">{index + 1}.</span>
                          <span className="text-slate-700">{section.name}</span>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2">
                          {getStatusIcon(section.complianceStatus)}
                          <span className="text-xs text-slate-500">{section.wordCount} w</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sections Content */}
                {proposalSections.map((section, index) => (
                  <div key={section.id} className="mb-6 sm:mb-12">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 sm:mb-4 gap-2">
                      <h2 className="text-lg sm:text-2xl font-bold text-slate-900">
                        {index + 1}. {section.name}
                      </h2>
                      <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-semibold border w-fit ${
                        getStatusColor(section.complianceStatus)
                      }`}>
                        {section.complianceStatus}
                      </span>
                    </div>
                    {section.content ? (
                      <div className="prose max-w-none text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {section.content}
                      </div>
                    ) : (
                      <p className="text-slate-400 italic text-sm">No content available for this section.</p>
                    )}
                    {section.aiAssisted && (
                      <p className="text-xs text-blue-600 mt-4 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                        </svg>
                        AI-Assisted Content
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 p-4 sm:p-6 border-t bg-white">
              <button 
                onClick={() => setShowPreview(false)}
                className="px-4 sm:px-6 py-2 text-sm sm:text-base text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium"
              >
                Close
              </button>
              <button className="px-4 sm:px-6 py-2 text-sm sm:text-base bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
                Export PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

