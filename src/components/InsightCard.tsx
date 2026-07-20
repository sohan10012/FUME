import React from 'react';
import type { MetricInsight } from '../types/analysis';
import { Apple, Activity, Moon, Droplet, Brain } from 'lucide-react';

interface InsightCardProps {
  title: string;
  insight: MetricInsight;
}

const getIcon = (title: string) => {
  switch (title.toLowerCase()) {
    case 'nutrition':
      return <Apple className="text-blue-500" size={20} />;
    case 'exercise / steps':
    case 'exercise':
      return <Activity className="text-blue-500" size={20} />;
    case 'sleep':
      return <Moon className="text-blue-500" size={20} />;
    case 'water intake':
    case 'water':
      return <Droplet className="text-blue-500" size={20} />;
    default:
      return <Brain className="text-blue-500" size={20} />;
  }
};

export const InsightCard: React.FC<InsightCardProps> = ({ title, insight }) => {
  const isHighConfidence = insight.confidence >= 80;
  const isMediumConfidence = insight.confidence >= 50 && insight.confidence < 80;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            {getIcon(title)}
            <h4 className="text-sm font-bold text-slate-800 tracking-wide">{title}</h4>
          </div>
          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
            isHighConfidence ? 'bg-green-50 text-green-700 border-green-200' :
            isMediumConfidence ? 'bg-amber-50 text-amber-700 border-amber-200' :
            'bg-red-50 text-red-700 border-red-200'
          }`}>
            {insight.confidence}% Confidence
          </span>
        </div>

        {/* Metric Details */}
        <div className="grid grid-cols-2 gap-3 text-xs border-t border-slate-100 pt-3">
          {insight.status && (
            <div className="col-span-2">
              <span className="block text-slate-400 font-medium mb-0.5">Status</span>
              <span className="text-slate-700 font-semibold text-sm">{insight.status}</span>
            </div>
          )}
          {insight.quality && (
            <div>
              <span className="block text-slate-400 font-medium mb-0.5">Quality</span>
              <span className="text-slate-700 font-semibold">{insight.quality}</span>
            </div>
          )}
          {insight.amount && (
            <div>
              <span className="block text-slate-400 font-medium mb-0.5">Amount</span>
              <span className="text-slate-700 font-semibold">{insight.amount}</span>
            </div>
          )}
          {insight.steps !== undefined && (
            <div>
              <span className="block text-slate-400 font-medium mb-0.5">Steps</span>
              <span className="text-slate-700 font-semibold">{insight.steps}</span>
            </div>
          )}
          {insight.symptoms && (
            <div>
              <span className="block text-slate-400 font-medium mb-0.5">Symptoms</span>
              <span className="text-slate-700 font-semibold">{insight.symptoms}</span>
            </div>
          )}
          {insight.stress && (
            <div>
              <span className="block text-slate-400 font-medium mb-0.5">Stress</span>
              <span className="text-slate-700 font-semibold">{insight.stress}</span>
            </div>
          )}
          <div>
            <span className="block text-slate-400 font-medium mb-0.5">Classification</span>
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${
              insight.classification === 'Confirmed Fact' ? 'bg-blue-50 text-blue-700 border-blue-200' :
              insight.classification === 'Client Reported' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
              insight.classification === 'AI Inference' ? 'bg-purple-50 text-purple-700 border-purple-200' :
              'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              {insight.classification}
            </span>
          </div>
        </div>
      </div>

      {/* Evidence Quote */}
      {insight.evidence ? (
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-[11px] text-slate-600">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Evidence</span>
          <p className="italic leading-relaxed">&ldquo;{insight.evidence}&rdquo;</p>
        </div>
      ) : (
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-[11px] text-slate-400 italic">
          No evidence cited.
        </div>
      )}
    </div>
  );
};
