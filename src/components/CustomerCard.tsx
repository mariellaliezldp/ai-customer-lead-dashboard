import React from 'react';
import { Customer } from '../types/customer.ts';
import { StatusBadge } from './StatusBadge.tsx';
import { Sparkles, Edit3, Trash2, Mail, Phone, Building2, Calendar } from 'lucide-react';

interface CustomerCardProps {
  customer: Customer;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onAISummary: (customer: Customer) => void;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  onView,
  onEdit,
  onDelete,
  onAISummary,
}) => {
  const initials = `${customer.firstName?.[0] || ''}${customer.lastName?.[0] || ''}`.toUpperCase();

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <div
      id={`card-customer-${customer.id}`}
      onClick={() => onView(customer)}
      className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 hover:border-indigo-300 hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between group"
    >
      <div>
        {/* Top: Avatar, Name, Status */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-indigo-700 shrink-0">
              {initials || 'L'}
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                {customer.firstName} {customer.lastName}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                <Building2 className="h-3 w-3 text-slate-400 shrink-0" />
                <span className="truncate max-w-[140px] font-medium">{customer.company}</span>
              </div>
            </div>
          </div>
          <StatusBadge status={customer.status} size="sm" />
        </div>

        {/* Contact info */}
        <div className="space-y-1.5 py-3 border-y border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{customer.email}</span>
          </div>
          {customer.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{customer.phone}</span>
            </div>
          )}
        </div>

        {/* Notes Preview */}
        <div className="mt-3">
          <p className="text-xs text-slate-600 line-clamp-2 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
            {customer.notes ? `"${customer.notes}"` : 'No interaction notes recorded.'}
          </p>
        </div>
      </div>

      {/* Footer: Date and Action Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
          <Calendar className="h-3 w-3" />
          <span>{formatDate(customer.updatedAt || customer.createdAt)}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            id={`card-btn-ai-${customer.id}`}
            onClick={() => onAISummary(customer)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 transition-colors"
            title="Generate AI Summary"
          >
            <Sparkles className="h-3 w-3 text-indigo-600" />
            <span>AI</span>
          </button>
          <button
            id={`card-btn-edit-${customer.id}`}
            onClick={() => onEdit(customer)}
            className="p-1 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-indigo-50 transition-colors"
            title="Edit"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
          <button
            id={`card-btn-delete-${customer.id}`}
            onClick={() => onDelete(customer)}
            className="p-1 text-slate-400 hover:text-red-500 rounded-md hover:bg-red-50 transition-colors"
            title="Delete"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
