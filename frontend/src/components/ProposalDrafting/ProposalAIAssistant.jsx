import React from 'react';
import { Bot, Sparkles, CheckCircle } from 'lucide-react';

export default function ProposalAIAssistant({ 
  selectedSection, 
  generateWithAI, 
  checkCompliance, 
  aiLoading, 
  proposal 
}) {
  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col">
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">AI Assistant</h3>
            <p className="text-xs text-slate-500">Help with: {selectedSection.name}</p>
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={generateWithAI}
            disabled={aiLoading || proposal.status === 'SUBMITTED'}
            className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {aiLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Content
              </>
            )}
          </button>

          <button
            onClick={checkCompliance}
            disabled={!selectedSection.content || aiLoading}
            className="w-full px-4 py-3 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {aiLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Check Compliance
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900 mb-2">Quick Tips</p>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• Use specific examples from your experience</li>
              <li>• Include quantitative metrics where possible</li>
              <li>• Address each requirement explicitly</li>
              <li>• Keep language clear and professional</li>
            </ul>
          </div>

          {selectedSection.content && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <p className="text-sm font-medium text-slate-900 mb-2">Section Stats</p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Word Count:</span>
                  <span className="font-semibold">{selectedSection.wordCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Paragraphs:</span>
                  <span className="font-semibold">{selectedSection.content.split('\n\n').filter(p => p.trim()).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Last Updated:</span>
                  <span className="font-semibold">Just now</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
