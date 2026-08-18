import React from 'react';
import { CustomerStatus } from '../types/customer.ts';

interface StatusBadgeProps {
  status: CustomerStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', className = '' }) => {
  const getStyles = () => {
    switch (status) {
      case 'New':
        return 'bg-blue-100 text-blue-700 border-blue-200/80';
      case 'Contacted':
        return 'bg-indigo-100 text-indigo-700 border-indigo-200/80';
      case 'Qualified':
        return 'bg-purple-100 text-purple-700 border-purple-200/80';
      case 'Proposal':
        return 'bg-amber-100 text-amber-700 border-amber-200/80';
      case 'Won':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200/80';
      case 'Lost':
        return 'bg-slate-100 text-slate-600 border-slate-200/80';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getDotColor = () => {
    switch (status) {
      case 'New':
        return 'bg-blue-500';
      case 'Contacted':
        return 'bg-indigo-500';
      case 'Qualified':
        return 'bg-purple-500';
      case 'Proposal':
        return 'bg-amber-500';
      case 'Won':
        return 'bg-emerald-500';
      case 'Lost':
        return 'bg-slate-400';
      default:
        return 'bg-slate-400';
    }
  };

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider',
    md: 'text-[11px] px-2.5 py-1 font-bold uppercase tracking-wider',
    lg: 'text-xs px-3 py-1.5 font-bold uppercase tracking-wider',
  };

  return (
    <span
      id={`badge-status-${status.toLowerCase()}`}
      className={`inline-flex items-center gap-1.5 rounded-md border ${getStyles()} ${sizeClasses[size]} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${getDotColor()}`} aria-hidden="true" />
      {status}
    </span>
  );
};
