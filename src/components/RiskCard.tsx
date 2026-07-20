import React from 'react';
import type { RiskFlag } from '../types/analysis';
import { ShieldCheck } from 'lucide-react';

interface RiskCardProps {
  risks: RiskFlag[];
}

export const RiskCard: React.FC<RiskCardProps> = ({ risks }) => {
  if (risks.length === 0) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-1 h-5 bg-emerald-500 rounded-full"></div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Risk Flags</h3>
        </div>
        <p className="text-sm text-white/30 italic flex items-center gap-2">
          <ShieldCheck size={16} className="text-emerald-500" />
          No significant risks detected.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-1 h-5 bg-red-500 rounded-full"></div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Risk Flags</h3>
      </div>
      <div className="space-y-3">
        {risks.map((risk, index) => {
          const borderColor = risk.severity === 'High'
            ? 'border-l-red-500'
            : risk.severity === 'Medium'
            ? 'border-l-amber-500'
            : 'border-l-blue-500';

          const badgeStyle = risk.severity === 'High'
            ? 'bg-red-500/10 text-red-400 border-red-500/20'
            : risk.severity === 'Medium'
            ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
            : 'bg-blue-500/10 text-blue-400 border-blue-500/20';

          return (
            <div
              key={index}
              className={`bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 border-l-[3px] ${borderColor} space-y-3`}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-sm font-bold text-white/85">{risk.title}</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider border ${badgeStyle}`}>
                  {risk.severity}
                </span>
              </div>
              {risk.evidence && (
                <div className="evidence-box p-3 text-[11px]">
                  <p className="italic text-white/35 leading-relaxed">&ldquo;{risk.evidence}&rdquo;</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
