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

  const renderEvidence = (evidenceText: string) => {
    if (!evidenceText || evidenceText.trim() === 'Unavailable') {
      return <span className="text-white/20 italic">No evidence specified</span>;
    }

    const lines = evidenceText
      .split(/[\n•]/)
      .map(l => l.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      return <p className="text-[11px] text-white/40 italic leading-relaxed">&ldquo;{evidenceText.replace(/^•\s*/, '')}&rdquo;</p>;
    }

    return (
      <ul className="list-disc pl-4 space-y-1 text-white/40 leading-relaxed">
        {lines.map((line, idx) => (
          <li key={idx} className="text-[11px] font-sans">
            {line}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-1 h-5 bg-red-500 rounded-full"></div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Risk Flags</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/[0.06] text-[10px] uppercase tracking-wider text-white/30">
              <th className="pb-3 font-semibold w-1/5">Risk Title</th>
              <th className="pb-3 font-semibold w-24">Severity</th>
              <th className="pb-3 font-semibold w-32">Classification</th>
              <th className="pb-3 font-semibold w-1/3">Explanation / Reason</th>
              <th className="pb-3 font-semibold">Supporting Evidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {risks.map((risk, index) => {
              const severityStyle = risk.severity === 'High'
                ? 'bg-red-500/10 text-red-400 border-red-500/20'
                : risk.severity === 'Medium'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : 'bg-blue-500/10 text-blue-400 border-blue-500/20';

              const classificationStyle =
                risk.classification === 'Confirmed Fact'
                  ? 'text-blue-400 border-blue-500/20 bg-blue-500/10'
                  : risk.classification === 'Client Reported'
                  ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10'
                  : risk.classification === 'AI Inference'
                  ? 'text-purple-400 border-purple-500/20 bg-purple-500/10'
                  : 'text-white/30 border-white/10 bg-white/5';

              return (
                <tr key={index} className="group hover:bg-white/[0.01] transition-colors">
                  <td className="py-4 pr-4 font-semibold text-[13px] text-white/90 align-top">
                    {risk.title}
                  </td>
                  <td className="py-4 pr-4 align-top">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider border ${severityStyle}`}>
                      {risk.severity}
                    </span>
                  </td>
                  <td className="py-4 pr-4 align-top">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider border ${classificationStyle}`}>
                      {risk.classification}
                    </span>
                  </td>
                  <td className="py-4 pr-4 text-[12px] text-white/60 align-top leading-relaxed font-sans">
                    {risk.explanation || 'Unavailable'}
                  </td>
                  <td className="py-4 align-top">
                    {renderEvidence(risk.evidence)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
