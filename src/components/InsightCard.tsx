import React from 'react';
import type { MetricInsight } from '../types/analysis';

interface InsightCardProps {
  title: string;
  insight: MetricInsight;
}

export const InsightCard: React.FC<InsightCardProps> = ({ title, insight }) => {
  return (
    <div className="bg-white border border-slate-200 p-5 rounded-md shadow-sm space-y-4">
      <div className="flex justify-between items-start">
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium ${
          insight.confidence >= 80 ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
          insight.confidence >= 50 ? 'bg-amber-50 text-amber-700 border border-amber-100' :
          'bg-rose-50 text-rose-700 border border-rose-100'
        }`}>
          {insight.confidence}% Confidence
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm border-t border-slate-100 pt-3">
        {insight.status && (
          <div>
            <span className="block text-xs text-slate-500 font-medium">Status</span>
            <span className="text-slate-800 font-semibold">{insight.status}</span>
          </div>
        )}
        {insight.quality && (
          <div>
            <span className="block text-xs text-slate-500 font-medium">Quality</span>
            <span className="text-slate-800 font-semibold">{insight.quality}</span>
          </div>
        )}
        {insight.amount && (
          <div>
            <span className="block text-xs text-slate-500 font-medium">Amount</span>
            <span className="text-slate-800 font-semibold">{insight.amount}</span>
          </div>
        )}
        {insight.steps !== undefined && (
          <div>
            <span className="block text-xs text-slate-500 font-medium">Steps</span>
            <span className="text-slate-800 font-semibold">{insight.steps}</span>
          </div>
        )}
        {insight.symptoms && (
          <div>
            <span className="block text-xs text-slate-500 font-medium">Symptoms</span>
            <span className="text-slate-800 font-semibold">{insight.symptoms}</span>
          </div>
        )}
        {insight.stress && (
          <div>
            <span className="block text-xs text-slate-500 font-medium">Stress</span>
            <span className="text-slate-800 font-semibold">{insight.stress}</span>
          </div>
        )}
        <div>
          <span className="block text-xs text-slate-500 font-medium">Classification</span>
          <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium mt-0.5 ${
            insight.classification === 'Confirmed Fact' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
            insight.classification === 'Client Reported' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' :
            insight.classification === 'AI Inference' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
            'bg-slate-50 text-slate-500 border border-slate-100'
          }`}>
            {insight.classification}
          </span>
        </div>
      </div>

      {insight.evidence ? (
        <div className="bg-slate-50 p-2.5 rounded text-xs text-slate-600 border border-slate-100">
          <span className="block font-medium text-slate-500 mb-1">Evidence</span>
          <p className="italic leading-relaxed">&ldquo;{insight.evidence}&rdquo;</p>
        </div>
      ) : (
        <div className="bg-slate-50 p-2.5 rounded text-xs text-slate-400 border border-slate-100 italic">
          No evidence cited.
        </div>
      )}
    </div>
  );
};
