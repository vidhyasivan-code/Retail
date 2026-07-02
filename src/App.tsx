/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { SalesData, StoreData } from './types';
import { generateMockData } from './utils/mockData';
import { FileUpload } from './components/FileUpload';
import { Dashboard } from './components/Dashboard';
import { LayoutDashboard } from 'lucide-react';

export default function App() {
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [storeData, setStoreData] = useState<StoreData[]>([]);
  const [useMock, setUseMock] = useState(true);

  useEffect(() => {
    if (useMock) {
      const mock = generateMockData();
      setStoreData(mock.stores);
      setSalesData(mock.sales);
    }
  }, [useMock]);

  const handleApplyData = (newStoreData: any[] | null, newSalesData: any[] | null) => {
    if (useMock) {
      setUseMock(false);
    }

    const getVal = (obj: any, keys: string[], defaultVal: any) => {
      const lowerObj = Object.keys(obj).reduce((acc, k) => {
        acc[k.toLowerCase().trim()] = obj[k];
        return acc;
      }, {} as any);
      
      for (const k of keys) {
        const val = lowerObj[k.toLowerCase().trim()];
        if (val !== undefined && val !== null && val !== '') return val;
      }
      return defaultVal;
    };

    const getNumVal = (obj: any, keys: string[], defaultVal: number) => {
      const val = getVal(obj, keys, defaultVal);
      if (typeof val === 'number') return isNaN(val) ? defaultVal : val;
      if (typeof val === 'string') {
        const parsed = parseFloat(val.replace(/[^0-9.-]+/g, ""));
        return isNaN(parsed) ? defaultVal : parsed;
      }
      return defaultVal;
    };

    const parseExcelDate = (val: any): string => {
      if (typeof val === 'number' && val > 30000 && val < 70000) {
        // Convert Excel serial date to JS Date
        const date = new Date(Math.round((val - 25569) * 86400 * 1000));
        // Format as YYYY-MM-DD
        return date.toISOString().split('T')[0];
      }
      if (val instanceof Date) {
        return val.toISOString().split('T')[0];
      }
      return String(val);
    };

    if (newStoreData) {
      const mapped = newStoreData.map((d: any) => ({
        storeId: String(getVal(d, ['storeId', 'Store ID', 'store id', 'id', 'Store_ID'], '')),
        storeName: String(getVal(d, ['storeName', 'Store Name', 'store name', 'name', 'Store_Name'], 'Unknown Store')),
        region: String(getVal(d, ['region', 'Region'], 'Unknown')),
        city: String(getVal(d, ['city', 'City'], 'Unknown')),
        storeFormat: String(getVal(d, ['storeFormat', 'Store Format', 'store format', 'format', 'Store_Format', 'type'], 'Unknown')),
      }));
      setStoreData(mapped);
    } else if (useMock) {
      setStoreData([]);
    }
    
    if (newSalesData) {
      const mapped = newSalesData.map((d: any, idx: number) => {
        const rawWeek = getVal(d, ['week', 'Week', 'date', 'Date', 'period', 'week_id', 'week id', 'week name', 'week number', 'week start date', 'week_start_date', 'week_start'], 'W1');
        const parsedWeek = parseExcelDate(rawWeek);
        
        let parsedYear = getVal(d, ['year', 'Year', 'yr'], null);
        if (!parsedYear && typeof rawWeek === 'number' && rawWeek > 30000 && rawWeek < 70000) {
          parsedYear = new Date(Math.round((rawWeek - 25569) * 86400 * 1000)).getFullYear().toString();
        } else if (!parsedYear && parsedWeek.match(/^\d{4}-\d{2}-\d{2}$/)) {
          parsedYear = parsedWeek.substring(0, 4);
        } else if (!parsedYear) {
          parsedYear = new Date().getFullYear().toString();
        }

        return {
          id: String(getVal(d, ['id', 'Transaction ID', 'transaction id', 'txn_id', 'Transaction_ID'], idx)),
          storeId: String(getVal(d, ['storeId', 'Store ID', 'store id', 'Store_ID'], '')),
          year: String(parsedYear),
          week: parsedWeek,
          category: String(getVal(d, ['category', 'Category', 'product category', 'department', 'group'], 'Unknown')),
          grossSales: getNumVal(d, ['grossSales', 'Gross Sales', 'gross sales', 'sales', 'Gross_Sales', 'Net Sales'], 0),
          discount: getNumVal(d, ['discount', 'Discount', 'markdown'], 0),
          returnAmount: getNumVal(d, ['returnAmount', 'Return Amount', 'return amount', 'returns', 'Return_Amount'], 0),
          targetSales: getNumVal(d, ['targetSales', 'Target Sales', 'target sales', 'target', 'Target_Sales'], 0),
          quantitySold: getNumVal(d, ['quantitySold', 'Quantity Sold', 'quantity sold', 'qty', 'Quantity_Sold', 'units'], 0),
          stockRemaining: getNumVal(d, ['stockRemaining', 'Stock Remaining', 'stock remaining', 'stock', 'Stock_Remaining', 'inventory'], 0),
        };
      });
      setSalesData(mapped);
    } else if (useMock) {
      setSalesData([]);
    }
  };

  return (
    <div className="app-bg">
      <header className="border-b border-white/5 sticky top-0 z-50 bg-[#050507]/50 backdrop-blur-md">
        <div className="max-w-[1024px] mx-auto px-5 h-[70px] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-[24px] font-extrabold tracking-[-0.05em] bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              RETAIL SALES INTELLIGENCE APP
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-[13px] text-[#94a3b8] font-semibold">Demo Data</span>
              <div className="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                <input 
                  type="checkbox" 
                  name="toggle" 
                  id="toggle" 
                  checked={useMock}
                  onChange={(e) => {
                    setUseMock(e.target.checked);
                    if (!e.target.checked) {
                      setSalesData([]);
                      setStoreData([]);
                    }
                  }}
                  className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 border-[#111116] appearance-none cursor-pointer transition-transform duration-200 ease-in-out"
                  style={{ transform: useMock ? 'translateX(100%)' : 'translateX(0)', borderColor: useMock ? '#3b82f6' : 'rgba(255,255,255,0.08)' }}
                />
                <label 
                  htmlFor="toggle" 
                  className={`toggle-label block overflow-hidden h-5 rounded-full bg-[#111116] border border-white/10 cursor-pointer transition-colors duration-200 ${useMock ? 'bg-blue-500/20' : ''}`}
                ></label>
              </div>
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-[1024px] mx-auto px-5 py-6 space-y-5">
        <FileUpload onApplyData={handleApplyData} />
        
        <Dashboard salesData={salesData} storeData={storeData} />
      </main>
    </div>
  );
}
