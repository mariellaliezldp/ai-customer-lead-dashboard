import React from 'react';
import { Customer } from '../types/customer.ts';
import { StatusBadge } from './StatusBadge.tsx';
import { Sparkles, Edit3, Trash2, Eye, Mail, Phone, Building2 } from 'lucide-react';

interface CustomerTableProps {
  customers: Customer[];
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onAISummary: (customer: Customer) => void;
}

export const CustomerTable: React.FC<CustomerTableProps> = ({
  customers,
  onView,
  onEdit,
  onDelete,
  onAISummary,
}) => {
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      <div className="bg-slate-50 px-6 py-3 border-b border-slate-200 flex items-center justify-between">
        <h2 className="text-xs font-bold text-slate-700 uppercase tracking-tight">
          Customer Leads Pipeline ({customers.length})
        </h2>
        <span className="text-[11px] text-slate-400 font-medium">Click row for full profile</span>
      </div>

      <div className="overflow-x-auto">
        <table id="customer-leads-table" className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-[10px] text-slate-400 uppercase font-bold border-b border-slate-100 tracking-wider">
              <th className="py-3 px-6">Name</th>
              <th className="py-3 px-6">Company</th>
              <th className="py-3 px-6">Contact</th>
              <th className="py-3 px-6">Status</th>
              <th className="py-3 px-6">Updated</th>
              <th className="py-3 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-slate-100">
            {customers.map((customer) => {
              const initials = `${customer.firstName?.[0] || ''}${customer.lastName?.[0] || ''}`.toUpperCase();

              return (
                <tr
                  key={customer.id}
                  id={`row-customer-${customer.id}`}
                  className="hover:bg-indigo-50/20 cursor-pointer transition-colors group"
                  onClick={() => onView(customer)}
                >
                  {/* Lead Name & Avatar */}
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-indigo-700 shrink-0">
                        {initials || 'L'}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {customer.firstName} {customer.lastName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {customer.email}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Company */}
                  <td className="py-3.5 px-6 text-slate-600">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate max-w-[170px]">{customer.company}</span>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="py-3.5 px-6 text-slate-600">
                    <div className="space-y-0.5 text-xs">
                      {customer.phone ? (
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Phone className="h-3 w-3 text-slate-400" />
                          <span>{customer.phone}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No phone logged</span>
                      )}
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-6">
                    <StatusBadge status={customer.status} size="sm" />
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-6 text-xs text-slate-400 whitespace-nowrap">
                    {formatDate(customer.updatedAt || customer.createdAt)}
                  </td>

                  {/* Actions */}
                  <td
                    className="py-3.5 px-6 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      {/* AI Summary Button */}
                      <button
                        id={`btn-ai-summary-${customer.id}`}
                        onClick={() => onAISummary(customer)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 transition-colors"
                        title="Generate Gemini AI Summary"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                        <span className="hidden sm:inline">AI Summary</span>
                      </button>

                      {/* View Details */}
                      <button
                        id={`btn-view-${customer.id}`}
                        onClick={() => onView(customer)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      {/* Edit */}
                      <button
                        id={`btn-edit-${customer.id}`}
                        onClick={() => onEdit(customer)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-indigo-50 transition-colors"
                        title="Edit Customer"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      {/* Delete */}
                      <button
                        id={`btn-delete-${customer.id}`}
                        onClick={() => onDelete(customer)}
                        className="p-1.5 text-slate-400 hover:text-red-500 rounded-md hover:bg-red-50 transition-colors"
                        title="Delete Customer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
