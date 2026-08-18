import React, { useState, useEffect } from 'react';
import { Customer, CreateCustomerInput, CustomerStatus } from '../types/customer.ts';
import { X, Save, AlertCircle, Sparkles } from 'lucide-react';

interface CustomerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCustomerInput) => Promise<void>;
  customerToEdit?: Customer | null;
  isSaving: boolean;
}

const statusOptions: CustomerStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal',
  'Won',
  'Lost',
];

export const CustomerFormModal: React.FC<CustomerFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  customerToEdit,
  isSaving,
}) => {
  const isEditing = Boolean(customerToEdit);

  const [formData, setFormData] = useState<CreateCustomerInput>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    notes: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        firstName: customerToEdit.firstName,
        lastName: customerToEdit.lastName,
        email: customerToEdit.email,
        phone: customerToEdit.phone || '',
        company: customerToEdit.company,
        status: customerToEdit.status,
        notes: customerToEdit.notes || '',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        company: '',
        status: 'New',
        notes: '',
      });
    }
    setErrors({});
    setServerError(null);
  }, [customerToEdit, isOpen]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required.';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required.';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!validate()) return;

    try {
      await onSubmit({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        company: formData.company.trim(),
        status: formData.status,
        notes: formData.notes.trim(),
      });
      onClose();
    } catch (err: any) {
      if (err.details) {
        const fieldErrors: Record<string, string> = {};
        for (const [key, msgs] of Object.entries(err.details)) {
          if (Array.isArray(msgs) && msgs.length > 0) {
            fieldErrors[key] = msgs[0] as string;
          }
        }
        setErrors(fieldErrors);
      }
      setServerError(err.message || 'Failed to save customer');
    }
  };

  const handleFillDemo = () => {
    const demoOptions = [
      {
        firstName: 'Sarah',
        lastName: 'Jenkins',
        email: 's.jenkins@vortex.co',
        phone: '+1 (555) 0123-4567',
        company: 'Vortex Digital',
        status: 'Proposal' as CustomerStatus,
        notes: 'CEO. Highly interested in enterprise tier. Concerned about migration downtime. Recommend scheduling a technical consultation session next Tuesday.',
      },
      {
        firstName: 'Marcus',
        lastName: 'Chen',
        email: 'marcus@cloudline.com',
        phone: '+1 (415) 555-0199',
        company: 'CloudLine Inc',
        status: 'Won' as CustomerStatus,
        notes: 'Director of DevOps. Closed 50-seat annual subscription. Transitioning to onboarding team.',
      },
    ];
    const picked = demoOptions[Math.floor(Math.random() * demoOptions.length)];
    setFormData(picked);
    setErrors({});
  };

  return (
    <div
      id="modal-customer-form"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {isEditing ? 'Edit Customer Lead' : 'Add New Customer Lead'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? 'Update contact details, company information, or CRM notes'
                : 'Enter lead details to create a new customer record'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                id="btn-fill-demo-data"
                onClick={handleFillDemo}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md border border-indigo-100 transition-colors"
                title="Fill sample lead details"
              >
                <Sparkles className="h-3 w-3 text-indigo-600" />
                <span>Fill Sample</span>
              </button>
            )}
            <button
              id="btn-close-form-modal"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {serverError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          {/* First & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                First Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-first-name"
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="e.g. Sarah"
                className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${
                  errors.firstName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.firstName && (
                <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Last Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-last-name"
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="e.g. Jenkins"
                className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${
                  errors.lastName ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.lastName && (
                <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.lastName}</p>
              )}
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. s.jenkins@vortex.co"
                className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${
                  errors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.email && (
                <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Phone Number
              </label>
              <input
                id="input-phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. +1 (555) 0123-4567"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Company & Pipeline Stage */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-company"
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. Vortex Digital"
                className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${
                  errors.company ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.company && (
                <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.company}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Pipeline Stage
              </label>
              <select
                id="select-status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as CustomerStatus })}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white cursor-pointer"
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interaction Notes */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              CRM Notes & Discovery Context
            </label>
            <textarea
              id="textarea-notes"
              rows={4}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Log discovery takeaways, tech stack preferences, team size, budget, timeline, and blockers for AI analysis..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all placeholder:text-slate-400 text-slate-800"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Detailed notes will power the Gemini AI lead summary and recommended action items.
            </p>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              id="btn-cancel-form"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-customer"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs disabled:opacity-50 transition-all cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Customer'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
