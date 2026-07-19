import React from 'react';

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
    <div className="bg-white border border-slate-200 p-6 rounded-md shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Human Review Workflow</h3>
          <p className="text-xs text-slate-500 mt-1">Review the AI generated intelligence and confirm the findings.</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-medium">Status:</span>
          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
            status === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
            status === 'Rejected' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
            'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            {status}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
        <button
          id="btn-approve"
          onClick={() => onStatusChange('Approved')}
          className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
            status === 'Approved'
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          Approve
        </button>
        <button
          id="btn-edit"
          onClick={onToggleEdit}
          className={`px-4 py-2 text-sm font-semibold rounded border transition-colors ${
            isEditing
              ? 'bg-slate-800 text-white border-slate-800 hover:bg-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {isEditing ? 'Save Changes' : 'Edit Findings'}
        </button>
        <button
          id="btn-reject"
          onClick={() => onStatusChange('Rejected')}
          className={`px-4 py-2 text-sm font-semibold rounded transition-colors ${
            status === 'Rejected'
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
          }`}
        >
          Reject
        </button>
      </div>
    </div>
  );
};
