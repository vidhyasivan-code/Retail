import React from 'react';
import { JoinedData, FilterState } from '../types';
import { Filter, X } from 'lucide-react';
import { cn } from '../utils/cn';

interface FilterBarProps {
  data: JoinedData[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
}

export const FilterBar: React.FC<FilterBarProps> = ({ data, filters, setFilters }) => {
  const getUniqueValues = (key: keyof JoinedData) => {
    return Array.from(new Set(data.map((item) => String(item[key]))))
      .filter((val) => val && val !== 'undefined' && val !== 'null')
      .sort();
  };

  const filterOptions = [
    { key: 'year' as keyof FilterState, label: 'Year', options: getUniqueValues('year') },
    { key: 'week' as keyof FilterState, label: 'Week', options: getUniqueValues('week') },
    { key: 'region' as keyof FilterState, label: 'Region', options: getUniqueValues('region') },
    { key: 'storeName' as keyof FilterState, stateKey: 'store', label: 'Store', options: getUniqueValues('storeName') },
    { key: 'city' as keyof FilterState, label: 'City', options: getUniqueValues('city') },
    { key: 'storeFormat' as keyof FilterState, label: 'Format', options: getUniqueValues('storeFormat') },
    { key: 'category' as keyof FilterState, label: 'Category', options: getUniqueValues('category') },
  ];

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => {
      const current = prev[key] || [];
      if (current.includes(value)) {
        return { ...prev, [key]: current.filter((v) => v !== value) };
      } else {
        return { ...prev, [key]: [...current, value] };
      }
    });
  };

  const clearFilters = () => {
    setFilters({ year: [], week: [], region: [], store: [], city: [], storeFormat: [], category: [] });
  };

  const activeFilterCount = Object.values(filters).reduce((acc, val) => acc + (Array.isArray(val) ? val.length : 0), 0);

  return (
    <div className="bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-md mb-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-white">
          <Filter className="w-5 h-5 text-blue-400" />
          <h3 className="text-[13px] font-semibold">Data Filters</h3>
          {activeFilterCount > 0 && (
            <span className="bg-blue-500/20 text-blue-400 text-[11px] px-2 py-0.5 rounded-full font-semibold">
              {activeFilterCount} active
            </span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button 
            onClick={clearFilters}
            className="text-[11px] text-[#94a3b8] hover:text-white flex items-center gap-1 transition-colors font-medium"
          >
            <X className="w-3 h-3" /> Clear All
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        {filterOptions.map((opt) => (
          <div key={opt.label} className="flex-1 min-w-[140px]">
            <label className="block text-[11px] font-semibold text-[#94a3b8] mb-1.5 uppercase tracking-wider">{opt.label}</label>
            <select
              className="w-full bg-[#111116] border border-white/10 text-[13px] text-gray-200 rounded-lg px-3 py-2 outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all appearance-none"
              onChange={(e) => handleFilterChange((opt.stateKey || opt.key) as keyof FilterState, e.target.value)}
              value=""
            >
              <option value="" disabled>Select {opt.label}...</option>
              {opt.options.map((val) => (
                <option key={val} value={val}>{val}</option>
              ))}
            </select>
            
            {/* Active Pills */}
            <div className="flex flex-wrap gap-1 mt-2">
              {(filters[(opt.stateKey || opt.key) as keyof FilterState] || []).map((val) => (
                <span 
                  key={val} 
                  className="inline-flex items-center gap-1.5 bg-blue-500/10 text-white text-[11px] px-3 py-1 rounded-full border border-blue-500/50 font-medium"
                >
                  {val}
                  <button 
                    onClick={() => handleFilterChange((opt.stateKey || opt.key) as keyof FilterState, val)}
                    className="hover:text-rose-400 focus:outline-none flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
