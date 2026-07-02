import React, { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { cn } from '../utils/cn';

interface FileUploadProps {
  onApplyData: (storeData: any[] | null, salesData: any[] | null) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onApplyData }) => {
  const [storeFile, setStoreFile] = useState<File | null>(null);
  const [salesFile, setSalesFile] = useState<File | null>(null);
  const [storeData, setStoreData] = useState<any[] | null>(null);
  const [salesData, setSalesData] = useState<any[] | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'store' | 'sales') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'store') setStoreFile(file);
    else setSalesFile(file);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      if (data) {
        const wb = XLSX.read(data, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const jsonData = XLSX.utils.sheet_to_json(ws);
        if (type === 'store') setStoreData(jsonData);
        else setSalesData(jsonData);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const UploadBox = ({ type, file }: { type: 'store' | 'sales'; file: File | null }) => (
    <div className="relative group">
      <div className={cn(
        "flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-xl transition-colors",
        file ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/10 bg-[#050507] hover:border-blue-500/50 hover:bg-white/5"
      )}>
        {file ? (
          <div className="flex flex-col items-center text-emerald-400 gap-2">
            <CheckCircle2 className="w-8 h-8" />
            <span className="text-[13px] font-semibold">{file.name}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-[#94a3b8] gap-2 group-hover:text-blue-400">
            <UploadCloud className="w-8 h-8" />
            <span className="text-[13px] font-semibold">Upload {type === 'store' ? 'Store Data' : 'Sales Data'}</span>
            <span className="text-[11px] uppercase tracking-wider opacity-70">Excel or CSV</span>
          </div>
        )}
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={(e) => handleFileUpload(e, type)}
        />
      </div>
    </div>
  );

  return (
    <div className="surface-panel p-5 mb-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold text-white tracking-wider">Data Import</h2>
            <p className="text-[13px] text-[#94a3b8]">Upload your retail datasets to generate insights.</p>
          </div>
        </div>
        {(storeData || salesData) && (
          <button 
            onClick={() => onApplyData(storeData, salesData)}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-[13px] font-semibold rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all cursor-pointer"
          >
            Apply Data
          </button>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UploadBox type="store" file={storeFile} />
        <UploadBox type="sales" file={salesFile} />
      </div>
    </div>
  );
};
