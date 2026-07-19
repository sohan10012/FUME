import React from 'react';
import type { ClientIntelligence } from '../types/analysis';

interface SummaryCardProps {
  data: ClientIntelligence;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ data }) => {
  return (
    <div className="bg-white border border-slate-200 p-6 rounded-md shadow-sm space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-2">Weekly Summary</h2>
        <p className="text-slate-700 leading-relaxed">{data.weekly_summary}</p>
      </div>
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-sm font-medium text-slate-500 mb-1">Engagement Level</h3>
        <div className="flex items-center space-x-2">
          <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-semibold ${
            data.engagement.level === 'High' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
            data.engagement.level === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
            data.engagement.level === 'Low' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
            'bg-slate-50 text-slate-700 border border-slate-200'
          }`}>
            {data.engagement.level}
          </span>
        </div>
        {data.engagement.evidence && (
          <div className="mt-2 text-xs text-slate-500 italic bg-slate-50 p-2 rounded">
            &ldquo;{data.engagement.evidence}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
};
