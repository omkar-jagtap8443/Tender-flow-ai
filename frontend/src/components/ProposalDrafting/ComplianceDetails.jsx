import React from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function ComplianceDetails({ selectedSection, showComplianceDetails, setShowComplianceDetails }) {
  if (!showComplianceDetails || selectedSection.complianceScore === 0) {
    return null;
  }

  return (
    <div className={`rounded-xl border-2 p-6 mb-6 ${
      selectedSection.complianceStatus === 'COMPLIANT' ? 'bg-green-50 border-green-200' :
      selectedSection.complianceStatus === 'PARTIAL' ? 'bg-orange-50 border-orange-200' :
      'bg-red-50 border-red-200'
    }`}>
      <h3 className="font-bold text-slate-900 mb-4">Compliance Analysis</h3>
      
      <div className="space-y-3 mb-4">
        <div>
          <h4 className="font-semibold text-sm text-slate-900 mb-2">✓ Requirements Addressed:</h4>
          <ul className="space-y-1 text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <span>Technical qualifications clearly stated</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <span>Relevant experience demonstrated</span>
            </li>
          </ul>
        </div>

        {selectedSection.complianceStatus !== 'COMPLIANT' && (
          <div>
            <h4 className="font-semibold text-sm text-slate-900 mb-2">⚠ Gaps Identified:</h4>
            <ul className="space-y-1 text-sm">
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                <span>Specific certification details missing</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                <span>Timeline commitment needs clarification</span>
              </li>
            </ul>
          </div>
        )}

        <div>
          <h4 className="font-semibold text-sm text-slate-900 mb-2">💡 AI Recommendations:</h4>
          <ul className="space-y-1 text-sm">
            <li>• Add specific ISO certification numbers and dates</li>
            <li>• Include quantitative metrics from past projects</li>
            <li>• Explicitly address the 3-year support commitment</li>
          </ul>
        </div>
      </div>

      <button
        onClick={() => setShowComplianceDetails(false)}
        className="text-sm text-slate-600 hover:text-slate-900 underline"
      >
        Hide Details
      </button>
    </div>
  );
}
