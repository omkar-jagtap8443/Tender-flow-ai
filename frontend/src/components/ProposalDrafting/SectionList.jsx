import React from 'react';
import { CheckCircle, AlertCircle, XCircle, Sparkles } from 'lucide-react';

export default function SectionList({ proposalSections, selectedSection, setSelectedSection, getStatusColor, getStatusIcon }) {
  return (
    <div className="w-80 bg-white border-r border-slate-200 overflow-y-auto">
      <div className="p-4">
        <h3 className="font-semibold text-slate-900 mb-4">Proposal Sections</h3>
        <div className="space-y-2">
          {proposalSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setSelectedSection(section)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                selectedSection.id === section.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className="font-medium text-slate-900 text-sm pr-2">{section.name}</span>
                <span className={`px-2 py-1 rounded text-xs font-semibold border flex items-center gap-1 flex-shrink-0 ${getStatusColor(section.complianceStatus)}`}>
                  {getStatusIcon(section.complianceStatus)}
                  {section.complianceStatus}
                </span>
              </div>
              
              <p className="text-xs text-slate-500 mb-3">Maps to: {section.tenderSectionName}</p>
              
              <div className="space-y-2">
                {section.complianceScore > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-slate-600">Compliance</span>
                      <span className="font-semibold">{section.complianceScore}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full ${
                          section.complianceScore >= 90 ? 'bg-green-500' :
                          section.complianceScore >= 60 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${section.complianceScore}%` }}
                      />
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{section.wordCount} words</span>
                  {section.aiAssisted && (
                    <span className="flex items-center gap-1 text-blue-600">
                      <Sparkles className="w-3 h-3" />
                      AI Assisted
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
