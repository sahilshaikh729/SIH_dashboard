import React from 'react';
import { api } from '../services/api';
import { FileText, Download, FileSpreadsheet, FileCode, Printer } from 'lucide-react';

export const ReportsPage: React.FC = () => {
  const handleExport = (format: 'json' | 'csv' | 'html') => {
    const url = api.getExportReportUrl(format);
    window.open(url, '_blank');
  };

  return (
    <div className="p-4 space-y-4 font-sans text-slate-100 flex-1 overflow-y-auto">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-lg font-mono text-xs">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-sky-400" />
          <span className="font-bold text-sm text-slate-100">DISASTER AFTER-ACTION MISSION REPORT GENERATOR</span>
        </div>
        <span className="text-slate-400 font-mono text-xs">Automated Incident Command System Export</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Export JSON Option */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-3 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
              <FileCode className="w-5 h-5" />
              <span>RAW JSON EXPORT</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Full structured JSON telemetry, survivor priority rankings, hazard polygons, and alert logs for automated GIS integration.
            </p>
          </div>
          <button 
            onClick={() => handleExport('json')}
            className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 rounded shadow flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD JSON</span>
          </button>
        </div>

        {/* Export CSV Option */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-3 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <FileSpreadsheet className="w-5 h-5" />
              <span>SPREADSHEET (CSV)</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              CSV tabular data containing survivor GPS coordinates, thermal confirmation status, and hazard perimeter locations.
            </p>
          </div>
          <button 
            onClick={() => handleExport('csv')}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded shadow flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>DOWNLOAD CSV</span>
          </button>
        </div>

        {/* Export Printable HTML / PDF Option */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 space-y-3 font-mono text-xs flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Printer className="w-5 h-5" />
              <span>PRINTABLE REPORT / PDF</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Formatted HTML summary report styled for direct printing or saving as PDF for emergency commanders.
            </p>
          </div>
          <button 
            onClick={() => handleExport('html')}
            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded shadow flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>GENERATE PDF REPORT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
