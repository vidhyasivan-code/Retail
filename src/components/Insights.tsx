import React from 'react';
import { JoinedData } from '../types';
import { generateInsights } from '../utils/dataProcessing';
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Target } from 'lucide-react';

interface InsightsProps {
  data: JoinedData[];
}

export const Insights: React.FC<InsightsProps> = ({ data }) => {
  const insights = generateInsights(data);

  if (!insights) return null;

  return (
    <div className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border border-blue-500/20 p-5 rounded-2xl flex flex-col md:flex-row gap-5 mb-5">
      <div className="flex items-center gap-3 mb-4 md:mb-0 md:w-1/4 border-r-0 md:border-r border-white/10 pr-4">
        <Lightbulb className="w-6 h-6 text-cyan-400" />
        <h2 className="text-[13px] font-semibold text-white">Business Action Summary</h2>
      </div>

      <div className="flex-1 flex flex-col sm:flex-row gap-5">
        <div className="flex-1 border-l-2 border-white/10 pl-4">
          <span className="block text-[10px] font-bold uppercase text-cyan-400 mb-1 tracking-wider">Regional High</span>
          <p className="text-[13px] text-gray-300">
            <strong className="text-white">{insights.bestRegion}</strong> is the top performing region with highest net sales.
          </p>
        </div>
        <div className="flex-1 border-l-2 border-white/10 pl-4">
          <span className="block text-[10px] font-bold uppercase text-rose-400 mb-1 tracking-wider">Target Miss</span>
          <p className="text-[13px] text-gray-300">
            <strong className="text-white">{insights.missingTargetStoresCount} Stores</strong> missed targets and need strategic review.
          </p>
        </div>
        <div className="flex-1 border-l-2 border-white/10 pl-4">
          <span className="block text-[10px] font-bold uppercase text-purple-400 mb-1 tracking-wider">High Return Risk</span>
          <p className="text-[13px] text-gray-300">
            {insights.highReturnCategories.length > 0 ? (
              <><strong className="text-white">{insights.highReturnCategories.join(', ')}</strong> categories are above 5% return rate.</>
            ) : (
              <span className="text-white">No categories are currently at risk.</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};
