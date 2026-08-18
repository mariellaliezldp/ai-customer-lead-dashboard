import React from 'react';
import { CustomerStatus } from '../types/customer.ts';
import { Search, X, SlidersHorizontal, LayoutGrid, List } from 'lucide-react';

interface CustomerFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: CustomerStatus | 'All';
  onStatusFilterChange: (status: CustomerStatus | 'All') => void;
  sortBy: string;
  onSortByChange: (sort: any) => void;
  sortOrder: 'asc' | 'desc';
  onSortOrderToggle: () => void;
  viewMode: 'table' | 'cards';
  onViewModeChange: (mode: 'table' | 'cards') => void;
  statusCounts: Record<string, number>;
}

const statusOptions: (CustomerStatus | 'All')[] = [
  'All',
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Won',
  'Lost',
];

export const CustomerFilters: React.FC<CustomerFiltersProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderToggle,
  viewMode,
  onViewModeChange,
  statusCounts,
}) => {
  return (
    <div id="customer-filters-bar" className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs mb-5">
      
      {/* Top row: Search input and Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        
        {/* Search Bar */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            id="input-search-customers"
            type="text"
            placeholder="Search customers or companies..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
          {searchTerm && (
            <button
              id="btn-clear-search"
              onClick={() => onSearchChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
              title="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sorting & Layout toggles */}
        <div className="flex items-center gap-2">
          
          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-400 hidden md:inline text-[11px] uppercase tracking-wider font-semibold">Sort:</span>
            <select
              id="select-sort-by"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              className="bg-transparent border-none text-xs font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="createdAt">Date Created</option>
              <option value="updatedAt">Last Updated</option>
              <option value="company">Company</option>
              <option value="firstName">First Name</option>
              <option value="lastName">Last Name</option>
              <option value="status">Pipeline Stage</option>
            </select>
            <button
              id="btn-toggle-sort-order"
              onClick={onSortOrderToggle}
              title={`Sorting: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
              className="ml-1 text-slate-500 hover:text-slate-900 px-1 py-0.5 rounded hover:bg-slate-200 transition-colors"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              id="btn-view-table"
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              id="btn-view-cards"
              onClick={() => onViewModeChange('cards')}
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                viewMode === 'cards'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

        </div>

      </div>

      {/* Bottom row: Pipeline Stage Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pt-3 mt-3 border-t border-slate-100 scrollbar-none">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0">Stage:</span>
        {statusOptions.map((status) => {
          const isSelected = statusFilter === status;
          const count = status === 'All'
            ? statusCounts['All'] || 0
            : statusCounts[status] || 0;

          return (
            <button
              key={status}
              id={`filter-pill-${status.toLowerCase()}`}
              onClick={() => onStatusFilterChange(status)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs transition-all ${
                isSelected
                  ? 'bg-indigo-600 text-white font-medium shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 font-normal'
              }`}
            >
              <span>{status}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  isSelected ? 'bg-indigo-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

    </div>
  );
};
