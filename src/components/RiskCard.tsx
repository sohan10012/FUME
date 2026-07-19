import React from 'react';
import type { RiskFlag } from '../types/analysis';

interface RiskCardProps {
  risks: RiskFlag[];
}

export const RiskCard: React.FC<RiskCardProps> = ({ risks }) => {
  if (risks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 p-5 rounded-md shadow-sm">
        <h3 className="text-base font-semibold text-slate-900 mb-2">Risk Flags</h3>
        <p className="text-sm text-slate-500 italic">No significant risks detected.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 p-5 rounded-md shadow-sm space-y-4">
      <h3 className="text-base font-semibold text-slate-900">Risk Flags</h3>
      <div className="space-y-3">
        {risks.map((risk, index) => (
          <div key={index} className="border border-slate-100 p-3 rounded bg-slate-50 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-800">{risk.title}</span>
              <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                risk.severity === 'High' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                risk.severity === 'Medium' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                'bg-slate-100 text-slate-700 border border-slate-200'
              }`}>
                {risk.severity} Severity
              </span>
            </div>
            {risk.evidence && (
              <div className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-100 italic">
                &ldquo;{risk.evidence}&rdquo;
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
