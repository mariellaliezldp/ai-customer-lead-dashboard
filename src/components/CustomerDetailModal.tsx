import React, { useState, useEffect } from 'react';
import { Customer, AISummaryResult } from '../types/customer.ts';
import { StatusBadge } from './StatusBadge.tsx';
import { api } from '../services/api.ts';
import {
  X,
  Sparkles,
  Edit3,
  Trash2,
  Mail,
  Phone,
  Building2,
  Calendar,
  FileText,
  Activity,
  AlertCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';

interface CustomerDetailModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  initialSummary?: AISummaryResult | null;
  onSummaryGenerated?: (customerId: string, summary: AISummaryResult) => void;
}

export const CustomerDetailModal: React.FC<CustomerDetailModalProps> = ({
  customer,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  initialSummary,
  onSummaryGenerated,
}) => {
  const [summary, setSummary] = useState<AISummaryResult | null>(initialSummary || null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  useEffect(() => {
    setSummary(initialSummary || null);
    setSummaryError(null);
  }, [customer?.id, initialSummary]);

  if (!isOpen || !customer) return null;

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    setSummaryError(null);
    try {
      const result = await api.generateSummary(customer.id);
      setSummary(result);
      if (onSummaryGenerated) {
        onSummaryGenerated(customer.id, result);
      }
    } catch (err: any) {
      setSummaryError(err.message || 'Failed to generate AI summary');
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-100 border-emerald-200';
    if (score >= 60) return 'text-indigo-700 bg-indigo-100 border-indigo-200';
    if (score >= 40) return 'text-amber-700 bg-amber-100 border-amber-200';
    return 'text-rose-700 bg-rose-100 border-rose-200';
  };

  return (
    <div
      id="modal-customer-details"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between bg-slate-50">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-base text-indigo-700 shrink-0">
              {`${customer.firstName?.[0] || ''}${customer.lastName?.[0] || ''}`.toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-slate-900">
                  {customer.firstName} {customer.lastName}
                </h2>
                <StatusBadge status={customer.status} size="sm" />
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span className="font-semibold text-slate-700">{customer.company}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-400">ID: {customer.id}</span>
              </div>
            </div>
          </div>

          <button
            id="btn-close-details-modal"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="px-6 py-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Quick info grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
            <div className="flex items-center gap-2.5 text-slate-700">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Email</span>
                <a
                  href={`mailto:${customer.email}`}
                  className="font-medium text-slate-900 hover:text-indigo-600 truncate block text-xs"
                >
                  {customer.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Phone className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Phone</span>
                <span className="font-medium text-slate-900 text-xs">
                  {customer.phone || 'Not provided'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Created</span>
                <span className="text-slate-600 text-xs">{formatDate(customer.createdAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-700">
              <Clock className="h-4 w-4 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Updated</span>
                <span className="text-slate-600 text-xs">{formatDate(customer.updatedAt)}</span>
              </div>
            </div>
          </div>

          {/* AI Intelligence Section matching Clean Minimalism Profile */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-6 bg-indigo-500 rounded-full shrink-0" />
                <h3 className="font-bold text-slate-800 text-sm">
                  AI Customer Profile (Gemini 3.7)
                </h3>
              </div>

              <button
                id="btn-generate-modal-ai-summary"
                onClick={handleGenerateSummary}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs focus:outline-hidden disabled:opacity-50 transition-all cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{summary ? 'Regenerate Analysis' : 'Run AI Analysis'}</span>
              </button>
            </div>

            {/* AI Error Alert */}
            {summaryError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{summaryError}</span>
              </div>
            )}

            {/* AI Loading State */}
            {isGenerating && (
              <div className="py-8 flex flex-col items-center justify-center gap-2.5 text-center">
                <div className="h-7 w-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium text-slate-600">
                  Synthesizing lead telemetry, pipeline stage, and notes with Gemini 3.7...
                </p>
              </div>
            )}

            {/* AI Summary Content */}
            {!isGenerating && summary && (
              <div className="space-y-4">
                
                {/* Score & Sentiment Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <Activity className="h-4 w-4 text-slate-400" />
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                        Deal Health Score
                      </span>
                      <span
                        className={`inline-block font-bold text-xs px-2 py-0.5 rounded border mt-0.5 ${getScoreColor(
                          summary.dealHealthScore
                        )}`}
                      >
                        {summary.dealHealthScore} / 100
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block text-right">
                      Lead Sentiment
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 text-xs font-bold rounded bg-slate-200 text-slate-700 mt-0.5">
                      {summary.sentiment}
                    </span>
                  </div>
                </div>

                {/* Gemini Insights Quote Box */}
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
                    Gemini Insights
                  </p>
                  <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100 text-xs text-slate-700 leading-relaxed italic">
                    "{summary.summary}"
                  </div>
                </div>

                {/* Key Points */}
                {summary.keyPoints?.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
                      Key Takeaways & Opportunity Context
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      {summary.keyPoints.map((point, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommended Next Actions Items */}
                {summary.recommendedNextActions?.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">
                      Action Items
                    </p>
                    <ul className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      {summary.recommendedNextActions.map((action, index) => (
                        <li key={index} className="flex items-start gap-2.5 text-xs text-slate-800 font-medium">
                          <input
                            type="checkbox"
                            defaultChecked={index === 0}
                            className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                          />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            )}

            {/* Prompt to generate if empty */}
            {!isGenerating && !summary && (
              <div className="text-center py-5 bg-slate-50 rounded-lg border border-dashed border-slate-300 p-4">
                <p className="text-xs text-slate-500 mb-2.5">
                  No AI summary generated yet for this customer lead.
                </p>
                <button
                  id="btn-trigger-first-ai-summary"
                  onClick={handleGenerateSummary}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Generate Gemini Intelligence</span>
                </button>
              </div>
            )}

          </div>

          {/* Quick Notes / Dark Section from Design */}
          <div className="bg-slate-900 rounded-xl p-5 text-white shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-slate-400" />
              <h3 className="text-sm font-bold text-white">CRM Notes & Logged Details</h3>
            </div>
            <div className="bg-slate-800 p-3 rounded-lg border border-slate-700 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed min-h-[60px]">
              {customer.notes ? (
                customer.notes
              ) : (
                <span className="text-slate-500 italic">No notes recorded for this lead yet.</span>
              )}
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            id="btn-delete-from-modal"
            onClick={() => onDelete(customer)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md border border-red-200 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Lead</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              id="btn-close-modal-footer"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-md border border-slate-300 transition-colors"
            >
              Close
            </button>
            <button
              id="btn-edit-from-modal"
              onClick={() => onEdit(customer)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-all shadow-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Edit Details</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
