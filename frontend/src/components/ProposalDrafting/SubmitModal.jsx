import React from 'react';
import { Lock } from 'lucide-react';

export default function SubmitModal({ 
  showSubmitModal, 
  setShowSubmitModal, 
  complianceSummary, 
  proposal, 
  confirmSubmit 
}) {
  if (!showSubmitModal) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6">
      <div className="bg-white rounded-xl max-w-lg w-full p-6">
        <h3 className="text-xl font-bold text-slate-900 mb-4">Submit Proposal?</h3>
        
        <div className="space-y-4 mb-6">
          <div className="bg-slate-50 rounded-lg p-4">
            <h4 className="font-semibold text-slate-900 mb-2">Submission Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Total Sections:</span>
                <span className="font-semibold">{complianceSummary.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Compliant:</span>
                <span className="font-semibold text-green-600">{complianceSummary.compliant}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Partial:</span>
                <span className="font-semibold text-orange-600">{complianceSummary.partial}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Overall Score:</span>
                <span className="font-semibold">{proposal.overallScore}%</span>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-sm text-orange-900">
              <strong>Important:</strong> Once submitted, you cannot edit this proposal. Please ensure all sections are complete and accurate.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setShowSubmitModal(false)}
            className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={confirmSubmit}
            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold flex items-center justify-center gap-2"
          >
            <Lock className="w-5 h-5" />
            Confirm Submit
          </button>
        </div>
      </div>
    </div>
  );
}
