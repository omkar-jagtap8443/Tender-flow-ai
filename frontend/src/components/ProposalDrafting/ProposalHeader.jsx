import React from 'react';
import { Save, Eye, Upload } from 'lucide-react';

export default function ProposalHeader({ proposal, complianceSummary, handleSubmit, handlePreview }) {
  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-slate-900">Proposal Draft</h1>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
              proposal.status === 'SUBMITTED' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
            }`}>
              {proposal.status}
            </span>
          </div>
          <p className="text-sm text-slate-600">For: {proposal.tenderTitle}</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium flex items-center gap-2">
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button 
            onClick={handlePreview}
            className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <button 
            onClick={handleSubmit}
            disabled={complianceSummary.missing > 0}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload className="w-4 h-4" />
            Submit Proposal
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-slate-600">Overall Compliance</span>
          <span className="font-semibold text-slate-900">{proposal.overallScore}%</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
            style={{ width: `${proposal.overallScore}%` }}
          />
        </div>
        <div className="flex items-center gap-6 mt-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span className="text-slate-600">{complianceSummary.compliant} Compliant</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full" />
            <span className="text-slate-600">{complianceSummary.partial} Partial</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span className="text-slate-600">{complianceSummary.missing} Missing</span>
          </div>
        </div>
      </div>
    </header>
  );
}
