import React from 'react';
import { Check, Edit2, X, ClipboardCheck } from 'lucide-react';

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
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-2">
          <ClipboardCheck className="text-blue-500" size={20} />
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Human Review Workflow</h3>
            <p className="text-xs text-slate-400 mt-0.5">Validate the AI-generated intelligence and save necessary changes.</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-semibold text-slate-400">Current Status:</span>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
            status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' :
            status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
            'bg-amber-50 text-amber-700 border-amber-200'
          }`}>
            {status}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100">
        <button
          id="btn-approve"
          onClick={() => onStatusChange('Approved')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            status === 'Approved'
              ? 'bg-green-600 text-white shadow-sm hover:bg-green-700'
              : 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100'
          }`}
        >
          <Check size={14} />
          Approve
        </button>

        <button
          id="btn-edit"
          onClick={onToggleEdit}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
            isEditing
              ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Edit2 size={14} />
          {isEditing ? 'Save Changes' : 'Edit Findings'}
        </button>

        <button
          id="btn-reject"
          onClick={() => onStatusChange('Rejected')}
          className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            status === 'Rejected'
              ? 'bg-red-600 text-white shadow-sm hover:bg-red-700'
              : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
          }`}
        >
          <X size={14} />
          Reject
        </button>
      </div>
    </div>
  );
};
