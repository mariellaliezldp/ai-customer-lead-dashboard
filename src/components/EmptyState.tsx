import React from 'react';
import { Users, UserPlus, RefreshCw, Search } from 'lucide-react';

interface EmptyStateProps {
  isFiltered: boolean;
  onClearFilters?: () => void;
  onAddCustomer: () => void;
  onResetSeed: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  isFiltered,
  onClearFilters,
  onAddCustomer,
  onResetSeed,
}) => {
  return (
    <div
      id="empty-state-container"
      className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto my-8 shadow-xs"
    >
      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-400 mb-4">
        {isFiltered ? <Search className="h-5 w-5" /> : <Users className="h-5 w-5" />}
      </div>

      <h3 className="text-base font-bold text-slate-900">
        {isFiltered ? 'No matching customer leads found' : 'No customer leads in the pipeline yet'}
      </h3>

      <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
        {isFiltered
          ? 'Try adjusting your search terms or clearing the pipeline stage filters.'
          : 'Get started by creating your first customer lead or load the demo dataset.'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {isFiltered && onClearFilters && (
          <button
            id="btn-empty-clear-filters"
            onClick={onClearFilters}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors"
          >
            Clear Filters
          </button>
        )}

        <button
          id="btn-empty-add-customer"
          onClick={onAddCustomer}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Customer</span>
        </button>

        {!isFiltered && (
          <button
            id="btn-empty-reset-seed"
            onClick={onResetSeed}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-300 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Load Demo Leads</span>
          </button>
        )}
      </div>
    </div>
  );
};
