import React from 'react';
import type { RiskFlag } from '../types/analysis';
import { AlertCircle } from 'lucide-react';

interface RiskCardProps {
  risks: RiskFlag[];
}

export const RiskCard: React.FC<RiskCardProps> = ({ risks }) => {
  if (risks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">Risk Flags</h3>
        <p className="text-sm text-slate-500 italic flex items-center gap-1.5">
          <AlertCircle size={16} className="text-green-500" />
          No significant risks detected.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Risk Flags</h3>
      <div className="space-y-3">
        {risks.map((risk, index) => {
          const isHigh = risk.severity === 'High';
          const isMedium = risk.severity === 'Medium';
          
          const borderClass = isHigh ? 'border-l-4 border-red-500' :
                             isMedium ? 'border-l-4 border-amber-500' :
                             'border-l-4 border-blue-500';

          const badgeClass = isHigh ? 'bg-red-50 text-red-700 border-red-200' :
                            isMedium ? 'bg-amber-50 text-amber-700 border-amber-200' :
                            'bg-blue-50 text-blue-700 border-blue-200';

          return (
            <div key={index} className={`border border-slate-100 rounded-lg p-4 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4 ${borderClass}`}>
              <div className="space-y-2 flex-1">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-bold text-slate-800">{risk.title}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${badgeClass}`}>
                    {risk.severity} Severity
                  </span>
                </div>
                {risk.evidence && (
                  <div className="text-xs text-slate-600 bg-white border border-slate-100 p-2.5 rounded-lg italic">
                    &ldquo;{risk.evidence}&rdquo;
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
