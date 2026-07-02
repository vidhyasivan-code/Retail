import React from 'react';
import { JoinedData } from '../types';
import { calculateKPIs } from '../utils/dataProcessing';
import { DollarSign, Target, ShoppingCart, RefreshCcw, Tag } from 'lucide-react';
import { cn } from '../utils/cn';

interface KPICardsProps {
  data: JoinedData[];
}

export const KPICards: React.FC<KPICardsProps> = ({ data }) => {
  const kpis = calculateKPIs(data);

  const formatCurrency = (val: number) => {
    if (isNaN(val)) return '$0';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
  };
  
  const formatPercent = (val: number) => {
    if (isNaN(val)) return '0.0%';
    return `${val.toFixed(1)}%`;
  };

  const cards = [
    {
      title: 'Net Sales',
      value: formatCurrency(kpis.netSales),
      icon: DollarSign,
      iconColor: 'text-blue-400',
      iconBg: 'bg-blue-400/10',
      highlightClass: 'kpi-card-blue',
      trend: 'Total Volume',
      trendColor: 'text-[#94a3b8]',
    },
    {
      title: 'Target Achievement',
      value: formatPercent(kpis.targetAchievement),
      icon: Target,
      iconColor: kpis.targetAchievement >= 100 ? 'text-purple-400' : 'text-amber-400',
      iconBg: kpis.targetAchievement >= 100 ? 'bg-purple-400/10' : 'bg-amber-400/10',
      highlightClass: kpis.targetAchievement >= 100 ? 'kpi-card-purple' : 'kpi-card-amber',
      trend: kpis.targetAchievement >= 100 ? '↑ On Track' : '↓ Needs Attention',
      trendColor: kpis.targetAchievement >= 100 ? 'text-emerald-500' : 'text-amber-500',
    },
    {
      title: 'Avg Transaction Value',
      value: formatCurrency(kpis.averageTransactionValue),
      icon: ShoppingCart,
      iconColor: 'text-cyan-400',
      iconBg: 'bg-cyan-400/10',
      highlightClass: 'kpi-card-cyan',
      trend: 'Steady',
      trendColor: 'text-[#94a3b8]',
    },
    {
      title: 'Return Rate',
      value: formatPercent(kpis.returnRate),
      icon: RefreshCcw,
      iconColor: kpis.returnRate > 5 ? 'text-rose-400' : 'text-emerald-400',
      iconBg: kpis.returnRate > 5 ? 'bg-rose-400/10' : 'bg-emerald-400/10',
      highlightClass: kpis.returnRate > 5 ? 'kpi-card-rose' : 'kpi-card-green',
      trend: kpis.returnRate > 5 ? '↑ High Returns' : '↓ Nominal',
      trendColor: kpis.returnRate > 5 ? 'text-rose-500' : 'text-emerald-500',
    },
    {
      title: 'Discount Rate',
      value: formatPercent(kpis.discountRate),
      icon: Tag,
      iconColor: 'text-emerald-400',
      iconBg: 'bg-emerald-400/10',
      highlightClass: 'kpi-card-green',
      trend: '↑ Optimization',
      trendColor: 'text-emerald-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-[15px] mb-5">
      {cards.map((c, i) => (
        <div key={i} className={cn("surface-panel p-4 flex flex-col justify-between kpi-card", c.highlightClass)}>
          <div className="flex justify-between items-start">
            <span className="text-[11px] uppercase tracking-[0.05em] text-[#94a3b8]">{c.title}</span>
            <div className={cn("p-1.5 rounded-lg", c.iconBg, c.iconColor)}>
              <c.icon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-[24px] font-bold text-white leading-none">{c.value}</span>
            <div className={cn("text-[11px] mt-1 font-medium", c.trendColor)}>{c.trend}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
