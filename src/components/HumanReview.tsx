import React from 'react';
import { Check, Pencil, X, ClipboardCheck } from 'lucide-react';

interface HumanReviewProps {
  status: 'Pending' | 'Approved' | 'Rejected';
  onStatusChange: (status: 'Pending' | 'Approved' | 'Rejected') => void;
  isEditing: boolean;
  onToggleEdit: () => void;
}

export const HumanReview: React.FC<HumanReviewProps> = ({
  status,
  onStatusChange,
  isEditing,
  onToggleEdit
}) => {
  return (
    <div className="glass-card p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-blue-400">
            <ClipboardCheck size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white/90">Human Review</h3>
            <p className="text-[11px] text-white/25 mt-0.5">Validate and confirm the AI-generated findings.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em]">Status</span>
          <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider border ${
            status === 'Approved'
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : status === 'Rejected'
              ? 'bg-red-500/10 text-red-400 border-red-500/20'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
          }`}>
            {status}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/[0.06]">
        <button
          id="btn-approve"
          type="button"
          onClick={() => onStatusChange('Approved')}
          className={`flex items-center gap-1.5 px-5 py-2 text-[11px] font-bold tracking-wide rounded-xl transition-all duration-200 cursor-pointer ${
            status === 'Approved'
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
          }`}
        >
          <Check size={13} />
          Approve
        </button>

        <button
          id="btn-edit"
          type="button"
          onClick={onToggleEdit}
          className={`flex items-center gap-1.5 px-5 py-2 text-[11px] font-bold tracking-wide rounded-xl border transition-all duration-200 cursor-pointer ${
            isEditing
              ? 'bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-500/20'
              : 'bg-white/[0.04] text-white/60 border-white/[0.08] hover:bg-white/[0.08] hover:text-white/80'
          }`}
        >
          <Pencil size={13} />
          {isEditing ? 'Save Changes' : 'Edit Findings'}
        </button>

        <button
          id="btn-reject"
          type="button"
          onClick={() => onStatusChange('Rejected')}
          className={`flex items-center gap-1.5 px-5 py-2 text-[11px] font-bold tracking-wide rounded-xl transition-all duration-200 cursor-pointer ${
            status === 'Rejected'
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
              : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
          }`}
        >
          <X size={13} />
          Reject
        </button>
      </div>
    </div>
  );
};
