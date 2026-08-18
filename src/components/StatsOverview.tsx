import React from 'react';
import { Customer, CustomerStatus } from '../types/customer.ts';
import { Users, TrendingUp, Award, Clock } from 'lucide-react';

interface StatsOverviewProps {
  customers: Customer[];
  selectedStatus: CustomerStatus | 'All';
  onStatusSelect: (status: CustomerStatus | 'All') => void;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  customers,
  selectedStatus,
  onStatusSelect,
}) => {
  const total = customers.length;
  const won = customers.filter((c) => c.status === 'Won').length;
  const lost = customers.filter((c) => c.status === 'Lost').length;
  const qualified = customers.filter((c) => c.status === 'Qualified').length;
  const proposal = customers.filter((c) => c.status === 'Proposal').length;
  const activePipeline = customers.filter(
    (c) => c.status !== 'Won' && c.status !== 'Lost'
  ).length;

  const winRate = total > 0 ? Math.round((won / (won + lost || 1)) * 100) : 0;

  const cards = [
    {
      id: 'stat-total-leads',
      label: 'Total Leads',
      value: total,
      subtext: `${activePipeline} active in pipeline`,
      icon: Users,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
      valueColor: 'text-slate-900',
      status: 'All' as const,
    },
    {
      id: 'stat-active-pipeline',
      label: 'Negotiating & Proposal',
      value: proposal + qualified,
      subtext: `${proposal} Proposal, ${qualified} Qualified`,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      valueColor: 'text-slate-900',
      status: 'Proposal' as const,
    },
    {
      id: 'stat-won-deals',
      label: 'Active Clients (Won)',
      value: won,
      subtext: `Target accounts converted`,
      icon: Award,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      valueColor: 'text-slate-900',
      status: 'Won' as const,
    },
    {
      id: 'stat-win-rate',
      label: 'Conversion Rate',
      value: `${winRate}%`,
      subtext: `Based on closed opportunities`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      valueColor: 'text-emerald-600',
      status: 'All' as const,
    },
  ];

  return (
    <div id="stats-overview-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = selectedStatus === card.status && card.status !== 'All';

        return (
          <div
            key={card.id}
            id={card.id}
            onClick={() => onStatusSelect(card.status)}
            className={`bg-white p-5 rounded-xl border transition-all cursor-pointer shadow-xs hover:border-slate-300 ${
              isSelected
                ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {card.label}
              </p>
              <div className={`p-1.5 rounded-lg ${card.bg} ${card.color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <p className={`text-2xl font-bold tracking-tight ${card.valueColor}`}>
                {card.value}
              </p>
            </div>
            <p className="text-xs text-slate-500 mt-1 truncate">{card.subtext}</p>
          </div>
        );
      })}
    </div>
  );
};
