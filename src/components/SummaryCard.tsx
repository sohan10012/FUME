import React from 'react';
import type { ClientIntelligence } from '../types/analysis';
import { UserCheck } from 'lucide-react';

interface SummaryCardProps {
  data: ClientIntelligence;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ data }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">Weekly Summary</h3>
        <p className="text-slate-700 leading-relaxed text-base">{data.weekly_summary}</p>
      </div>
      
      {data.engagement && (
        <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-slate-600">
            <UserCheck size={18} className="text-blue-500" />
            <span className="text-sm font-medium">Engagement Level</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
              data.engagement.level === 'High' ? 'bg-green-50 text-green-700 border-green-200' :
              data.engagement.level === 'Medium' ? 'bg-amber-50 text-amber-700 border-amber-200' :
              data.engagement.level === 'Low' ? 'bg-red-50 text-red-700 border-red-200' :
              'bg-slate-50 text-slate-600 border-slate-200'
            }`}>
              {data.engagement.level}
            </span>
            {data.engagement.evidence && (
              <span className="text-xs text-slate-500 italic max-w-md truncate" title={data.engagement.evidence}>
                &ldquo;{data.engagement.evidence}&rdquo;
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
