import React from 'react';
import type { ClientIntelligence } from '../types/analysis';
import { UserCheck } from 'lucide-react';

interface SummaryCardProps {
  data: ClientIntelligence;
}

export const SummaryCard: React.FC<SummaryCardProps> = ({ data }) => {
  return (
    <div className="glass-card p-6 space-y-4">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Weekly Summary</h3>
        </div>
        <p className="text-white/80 leading-relaxed text-[15px]">{data.weekly_summary}</p>
      </div>

      {data.engagement && (
        <div className="border-t border-white/[0.06] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-white/50">
            <UserCheck size={16} />
            <span className="text-xs font-medium tracking-wide">Engagement Level</span>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold tracking-wide border ${
              data.engagement.level === 'High'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : data.engagement.level === 'Medium'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : data.engagement.level === 'Low'
                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                : 'bg-white/5 text-white/40 border-white/10'
            }`}>
              {data.engagement.level}
            </span>
            {data.engagement.evidence && (
              <span className="text-[11px] text-white/30 italic max-w-sm truncate hidden md:inline" title={data.engagement.evidence}>
                {data.engagement.evidence}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
