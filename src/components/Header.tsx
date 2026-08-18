import React from 'react';
import { UserPlus, Sparkles, RefreshCw, Database, Bot, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  onAddClick: () => void;
  onRefreshClick: () => void;
  onResetSeedClick: () => void;
  isLoading: boolean;
  dbInfo?: { isPostgres: boolean; message: string };
  aiInfo?: { configured: boolean; model: string };
}

export const Header: React.FC<HeaderProps> = ({
  onAddClick,
  onRefreshClick,
  onResetSeedClick,
  isLoading,
  dbInfo,
  aiInfo,
}) => {
  return (
    <header id="app-header" className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3.5 gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-xs">
              L
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-lg text-slate-900 tracking-tight">
                  LeadFlow AI
                </span>
                <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                  PostgreSQL • Gemini 3.7
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Clean customer relationship and AI lead intelligence engine
              </p>
            </div>
          </div>

          {/* System Indicators & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            
            {/* Status pills */}
            <div className="hidden lg:flex items-center gap-2 pr-2 border-r border-slate-200">
              <div
                id="pill-db-status"
                title={dbInfo?.message || 'Database status'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-slate-50 text-slate-700 border border-slate-200"
              >
                <Database className="h-3.5 w-3.5 text-slate-400" />
                <span>{dbInfo?.isPostgres ? 'PostgreSQL' : 'Local Engine'}</span>
                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              </div>

              <div
                id="pill-ai-status"
                title="Gemini AI Summary Engine"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100"
              >
                <Bot className="h-3.5 w-3.5 text-indigo-600" />
                <span>Gemini 3.7</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            </div>

            {/* Refresh Button */}
            <button
              id="btn-refresh-leads"
              onClick={onRefreshClick}
              disabled={isLoading}
              className="inline-flex items-center justify-center p-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors shadow-xs"
              title="Refresh leads list"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-indigo-600' : ''}`} />
            </button>

            {/* Reset Demo Data Button */}
            <button
              id="btn-reset-demo-data"
              onClick={onResetSeedClick}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-slate-400 disabled:opacity-50 transition-colors"
            >
              <span>Reset Demo</span>
            </button>

            {/* Add Customer Button */}
            <button
              id="btn-add-customer-header"
              onClick={onAddClick}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 shadow-xs active:scale-[0.99] transition-all"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add Customer</span>
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
