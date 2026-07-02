import React, { useMemo } from 'react';
import { JoinedData } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis, Legend
} from 'recharts';

interface ChartsProps {
  data: JoinedData[];
}

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 p-3 rounded-lg shadow-xl">
        <p className="text-sm font-medium text-gray-200 mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 text-xs">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-400">{entry.name}:</span>
            <span className="text-white font-medium">
              {entry.name.toLowerCase().includes('rate') || entry.name.toLowerCase().includes('risk') 
                ? `${Number(entry.value).toFixed(1)}%`
                : typeof entry.value === 'number' && entry.value > 1000 
                  ? `$${(entry.value / 1000).toFixed(1)}k` 
                  : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const Charts: React.FC<ChartsProps> = ({ data }) => {

  const weeklyTrend = useMemo(() => {
    const agg: Record<string, number> = {};
    data.forEach(d => { agg[d.week] = (agg[d.week] || 0) + d.netSales; });
    return Object.entries(agg).map(([week, sales]) => ({ week, sales })).sort((a, b) => a.week.localeCompare(b.week));
  }, [data]);

  const regionSales = useMemo(() => {
    const agg: Record<string, number> = {};
    data.forEach(d => { agg[d.region] = (agg[d.region] || 0) + d.netSales; });
    return Object.entries(agg).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [data]);

  const categoryPerf = useMemo(() => {
    const agg: Record<string, { net: number, returns: number }> = {};
    data.forEach(d => { 
      if(!agg[d.category]) agg[d.category] = { net: 0, returns: 0 };
      agg[d.category].net += d.netSales;
      agg[d.category].returns += d.returnAmount;
    });
    return Object.entries(agg).map(([category, vals]) => ({ 
      category, 
      Sales: vals.net,
      Returns: vals.returns
    })).sort((a, b) => b.Sales - a.Sales);
  }, [data]);

  const storeLeaderboard = useMemo(() => {
    const agg: Record<string, number> = {};
    data.forEach(d => { agg[d.storeName] = (agg[d.storeName] || 0) + d.netSales; });
    const sorted = Object.entries(agg).map(([store, sales]) => ({ store, sales })).sort((a, b) => b.sales - a.sales);
    return sorted.slice(0, 5);
  }, [data]);

  const bottomStores = useMemo(() => {
    const agg: Record<string, number> = {};
    data.forEach(d => { agg[d.storeName] = (agg[d.storeName] || 0) + d.netSales; });
    const sorted = Object.entries(agg).map(([store, sales]) => ({ store, sales })).sort((a, b) => a.sales - b.sales);
    return sorted.slice(0, 5);
  }, [data]);

  const stockoutRisk = useMemo(() => {
    // Map categories to risk = (quantitySold / (quantitySold + stockRemaining)) * 100
    const agg: Record<string, { sold: number, stock: number }> = {};
    data.forEach(d => {
      if(!agg[d.category]) agg[d.category] = { sold: 0, stock: 0 };
      agg[d.category].sold += d.quantitySold;
      agg[d.category].stock += d.stockRemaining;
    });
    return Object.entries(agg).map(([category, vals]) => ({
      category,
      Risk: vals.sold + vals.stock > 0 ? (vals.sold / (vals.sold + vals.stock)) * 100 : 0,
      Volume: vals.sold
    }));
  }, [data]);


  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-[15px]">
      
      {/* Weekly Trend */}
      <div className="surface-panel p-4 flex flex-col col-span-1 lg:col-span-2 h-[350px]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[13px] font-semibold text-white">Weekly Sales Trend</h3>
        </div>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyTrend} margin={{ top: 5, right: 20, bottom: 25, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="week" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="sales" stroke="#22d3ee" strokeWidth={3} dot={{ r: 0 }} activeDot={{ r: 6, fill: '#22d3ee', stroke: '#111116', strokeWidth: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales by Region */}
      <div className="surface-panel p-4 flex flex-col h-[350px]">
        <h3 className="text-[13px] font-semibold text-white mb-4">Sales by Region</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
              <Pie
                data={regionSales}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {regionSales.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Performance */}
      <div className="surface-panel p-4 flex flex-col col-span-1 lg:col-span-2 h-[350px]">
        <h3 className="text-[13px] font-semibold text-white mb-4">Category Performance</h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryPerf} margin={{ top: 5, right: 20, bottom: 25, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Sales" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="Returns" fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Stockout Risk */}
      <div className="surface-panel p-4 flex flex-col h-[350px]">
        <h3 className="text-[13px] font-semibold text-white mb-4 flex justify-between">
          Stockout Risk <span className="text-rose-500 font-normal">Critical</span>
        </h3>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 25, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="category" dataKey="category" name="Category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis type="number" dataKey="Risk" name="Risk %" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} />
              <ZAxis type="number" dataKey="Volume" range={[50, 400]} name="Sales Volume" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
              <Scatter name="Risk" data={stockoutRisk} fill="#f43f5e">
                 {stockoutRisk.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index+4) % COLORS.length]} />
                  ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top 5 & Bottom 5 Stores (New Leaderboards) */}
      <div className="surface-panel p-4 flex flex-col col-span-1 lg:col-span-3">
        <h3 className="text-[13px] font-semibold text-white mb-4">Store Performance Leaderboards</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="text-[11px] font-bold text-[#10b981] uppercase tracking-wider mb-3">Top 5 Stores (Highest Net Sales)</h4>
            <div className="space-y-3">
              {storeLeaderboard.map((s, i) => (
                <div key={s.store} className="flex justify-between items-center text-[13px] border-b border-white/5 pb-2">
                  <span className="text-white"><span className="text-gray-500 mr-2">{i+1}.</span>{s.store}</span>
                  <span className="font-semibold text-white">${(s.sales).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</span>
                </div>
              ))}
              {storeLeaderboard.length === 0 && <span className="text-gray-500 text-[12px]">No data</span>}
            </div>
          </div>
          <div>
            <h4 className="text-[11px] font-bold text-[#f43f5e] uppercase tracking-wider mb-3">Bottom 5 Stores (Lowest Net Sales)</h4>
            <div className="space-y-3">
              {bottomStores.map((s, i) => (
                <div key={s.store} className="flex justify-between items-center text-[13px] border-b border-white/5 pb-2">
                  <span className="text-white"><span className="text-gray-500 mr-2">{i+1}.</span>{s.store}</span>
                  <span className="font-semibold text-white">${(s.sales).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</span>
                </div>
              ))}
              {bottomStores.length === 0 && <span className="text-gray-500 text-[12px]">No data</span>}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
