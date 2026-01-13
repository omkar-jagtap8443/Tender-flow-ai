import React from 'react';
import { Sparkles } from 'lucide-react';

export default function ContentEditor({ 
  selectedSection, 
  proposal, 
  updateSectionContent, 
  getStatusColor, 
  getStatusIcon 
}) {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Section Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{selectedSection.name}</h2>
            <p className="text-sm text-slate-600">
              Responding to: <span className="font-medium">{selectedSection.tenderSectionName}</span>
            </p>
          </div>
          <span className={`px-4 py-2 rounded-lg font-semibold border-2 flex items-center gap-2 ${getStatusColor(selectedSection.complianceStatus)}`}>
            {getStatusIcon(selectedSection.complianceStatus)}
            {selectedSection.complianceStatus}
          </span>
        </div>

        {selectedSection.complianceScore > 0 && (
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">Compliance Score</span>
              <span className="text-lg font-bold text-slate-900">{selectedSection.complianceScore}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
              <div 
                className={`h-full ${
                  selectedSection.complianceScore >= 90 ? 'bg-green-500' :
                  selectedSection.complianceScore >= 60 ? 'bg-orange-500' : 'bg-red-500'
                }`}
                style={{ width: `${selectedSection.complianceScore}%` }}
              />
            </div>
            {selectedSection.lastChecked && (
              <p className="text-xs text-slate-500 mt-2">
                Last checked: {selectedSection.lastChecked.toLocaleTimeString()}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Editor */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <textarea
          value={selectedSection.content}
          onChange={(e) => updateSectionContent(e.target.value)}
          disabled={proposal.status === 'SUBMITTED'}
          className="w-full h-96 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:bg-slate-50 disabled:text-slate-600 font-mono text-sm"
          placeholder={`Write your response for ${selectedSection.name} here...\n\nOr use the AI Assistant to generate professional content based on tender requirements.`}
        />
        <div className="flex items-center justify-between mt-3 text-sm text-slate-600">
          <span>{selectedSection.wordCount} words</span>
          {selectedSection.aiAssisted && (
            <span className="flex items-center gap-1 text-blue-600">
              <Sparkles className="w-4 h-4" />
              AI-assisted content
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
