import React, { useState, useMemo } from 'react';
import { SalesData, StoreData, JoinedData, FilterState } from '../types';
import { joinData, applyFilters } from '../utils/dataProcessing';
import { FilterBar } from './FilterBar';
import { KPICards } from './KPICards';
import { Charts } from './Charts';
import { Insights } from './Insights';
import { Download, Share2 } from 'lucide-react';
import * as XLSX from 'xlsx';

interface DashboardProps {
  salesData: SalesData[];
  storeData: StoreData[];
}

export const Dashboard: React.FC<DashboardProps> = ({ salesData, storeData }) => {
  const [filters, setFilters] = useState<FilterState>({
    year: [],
    week: [],
    region: [],
    store: [],
    city: [],
    storeFormat: [],
    category: [],
  });

  const joinedData = useMemo(() => joinData(salesData, storeData), [salesData, storeData]);
  const filteredData = useMemo(() => applyFilters(joinedData, filters), [joinedData, filters]);

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(filteredData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Filtered_Data");
    XLSX.writeFile(wb, "Retail_Sales_Export.xlsx");
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      alert("App link copied to clipboard!");
    });
  };

  if (joinedData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed border-gray-800 rounded-2xl">
        <p className="text-gray-500 font-medium">Upload data to generate insights.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h2 className="text-[15px] font-bold text-white uppercase tracking-wider">Sales Intelligence</h2>
          <p className="text-[11px] text-[#94a3b8] uppercase tracking-wider">{filteredData.length} Records Analyzed</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleShare}
            className="px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer border border-white/10 bg-[#111116] text-white hover:bg-white/5 transition-all"
          >
            Share App
          </button>
          <button 
            onClick={handleExport}
            className="px-4 py-2 rounded-lg text-[13px] font-semibold cursor-pointer border-none bg-blue-500 text-white hover:bg-blue-600 transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)]"
          >
            Export Insights
          </button>
        </div>
      </div>

      <FilterBar data={joinedData} filters={filters} setFilters={setFilters} />
      
      {filteredData.length > 0 ? (
        <>
          <KPICards data={filteredData} />
          <Charts data={filteredData} />
          <Insights data={filteredData} />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
          <p className="text-[#94a3b8] font-medium text-[13px] uppercase tracking-wider">No data matches the current filters.</p>
          <button 
            onClick={() => setFilters({ year: [], week: [], region: [], store: [], city: [], storeFormat: [], category: [] })}
            className="mt-4 px-4 py-2 bg-[#111116] border border-white/10 text-white rounded-lg hover:bg-white/5 transition-colors text-[13px] font-semibold"
          >
            Clear Filters
          </button>
        </div>
      )}

    </div>
  );
};
