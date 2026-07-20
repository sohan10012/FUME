import React from 'react';
import type { MetricInsight } from '../types/analysis';
import { Apple, Activity, Moon, Droplets, Brain } from 'lucide-react';

interface InsightCardProps {
  title: string;
  insight: MetricInsight;
}

const iconMap: Record<string, React.ReactNode> = {
  'nutrition': <Apple size={18} />,
  'exercise / steps': <Activity size={18} />,
  'sleep': <Moon size={18} />,
  'water intake': <Droplets size={18} />,
  'symptoms / stress': <Brain size={18} />,
};

export const InsightCard: React.FC<InsightCardProps> = ({ title, insight }) => {
  const icon = iconMap[title.toLowerCase()] || <Activity size={18} />;

  const confidenceColor = insight.confidence >= 90
    ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10'
    : insight.confidence >= 75
    ? 'text-amber-400 border-amber-500/20 bg-amber-500/10'
    : 'text-red-400 border-red-500/20 bg-red-500/10';

  const classificationColor =
    insight.classification === 'Confirmed Fact'
      ? 'text-blue-400 border-blue-500/20 bg-blue-500/10'
      : insight.classification === 'Client Reported'
      ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10'
      : insight.classification === 'AI Inference'
      ? 'text-purple-400 border-purple-500/20 bg-purple-500/10'
      : 'text-white/30 border-white/10 bg-white/5';

  const renderEvidence = (evidenceText: string) => {
    if (!evidenceText || evidenceText.trim() === 'Unavailable') {
      return <span className="text-white/20 italic">No evidence cited.</span>;
    }

    const lines = evidenceText
      .split(/[\n•]/)
      .map(l => l.trim())
      .filter(Boolean);

    if (lines.length <= 1) {
      return <p className="italic text-white/40 leading-relaxed">&ldquo;{evidenceText.replace(/^•\s*/, '')}&rdquo;</p>;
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
    <div className="glass-card glass-card-hover p-5 flex flex-col justify-between space-y-4 transition-all duration-200">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-blue-400">
            {icon}
          </div>
          <h4 className="text-sm font-bold text-white/90 tracking-wide">{title}</h4>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider border ${confidenceColor}`}>
          {insight.confidence}%
        </span>
      </div>

      {/* Metrics */}
      <div className="space-y-2.5 border-t border-white/[0.06] pt-3">
        {insight.status && (
          <div>
            <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-0.5">Status</span>
            <span className="text-[13px] text-white/70 font-medium leading-snug">{insight.status}</span>
          </div>
        )}
        {insight.quality && (
          <div>
            <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-0.5">Quality</span>
            <span className="text-[13px] text-white/70 font-medium">{insight.quality}</span>
          </div>
        )}
        {insight.amount && (
          <div>
            <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-0.5">Amount</span>
            <span className="text-[13px] text-white/70 font-medium">{insight.amount}</span>
          </div>
        )}
        {insight.steps !== undefined && (
          <div>
            <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-0.5">Steps</span>
            <span className="text-[13px] text-white/70 font-medium">{insight.steps}</span>
          </div>
        )}
        {insight.symptoms && (
          <div>
            <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-0.5">Symptoms</span>
            <span className="text-[13px] text-white/70 font-medium">{insight.symptoms}</span>
          </div>
        )}
        {insight.stress && (
          <div>
            <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-0.5">Stress</span>
            <span className="text-[13px] text-white/70 font-medium">{insight.stress}</span>
          </div>
        )}
        <div>
          <span className="block text-[10px] font-semibold text-white/25 uppercase tracking-[0.15em] mb-1">Classification</span>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider border ${classificationColor}`}>
            {insight.classification}
          </span>
        </div>
      </div>

      {/* Evidence */}
      <div className="evidence-box p-3 text-[11px] space-y-1.5">
        <span className="block text-[9px] font-bold text-white/20 uppercase tracking-[0.2em]">Evidence</span>
        {renderEvidence(insight.evidence)}
      </div>

      {/* Explainability Section */}
      {insight.reason && insight.reason !== 'Unavailable' && (
        <div className="border-t border-white/[0.04] pt-2.5">
          <span className="block text-[9px] font-bold text-white/20 uppercase tracking-[0.2em] mb-1">Explainability / Why?</span>
          <p className="text-[11px] text-white/40 leading-relaxed font-sans">{insight.reason}</p>
        </div>
      )}
    </div>
  );
};
