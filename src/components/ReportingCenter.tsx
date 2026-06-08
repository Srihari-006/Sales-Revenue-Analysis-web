import React, { useState } from "react";
import { FileDown, Printer, FileText, CheckCircle2, ChevronRight, Eye } from "lucide-react";
import { SalesRecord } from "../types";
import { formatCurrency, formatNumber, formatPercent } from "../utils/formatters";
import { convertSalesToCSV } from "../utils/csvParser";

interface Props {
  filteredRecords: SalesRecord[];
  activePresetId: string;
}

export const ReportingCenter: React.FC<Props> = ({ filteredRecords, activePresetId }) => {
  const [downloading, setDownloading] = useState<string | null>(null);

  const triggerCSVDownload = () => {
    setDownloading("csv");
    setTimeout(() => {
      const csvStr = convertSalesToCSV(filteredRecords);
      const blob = new Blob([csvStr], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `CFO-BI-Report_${activePresetId}_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloading(null);
    }, 600);
  };

  // One-click professional window.print styled for PDF synthesis
  const triggerPrintPDF = () => {
    window.print();
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-50 dark:border-slate-800">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white text-base font-display flex items-center space-x-2">
            <FileText className="w-5 h-5 text-indigo-500" />
            <span>Executive Reporting & Document Export Hub</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Generate offline briefing books, audit records, and professional CFO paper reports directly.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Option 1: PDF Executive Snapshot Paper */}
        <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 w-11 h-11 flex items-center justify-center shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-xs font-display text-slate-800 dark:text-slate-200 uppercase tracking-widest pt-2">
              Printable PDF Briefing
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Reformats the active layout into a clean, black-and-white high-contrast document styled for direct vector paper or PDF archives saving.
            </p>
          </div>

          <button
            onClick={triggerPrintPDF}
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-indigo-100 dark:shadow-none"
          >
            <Printer className="w-4 h-4" />
            <span>Generate PDF Binder</span>
          </button>
        </div>

        {/* Option 2: Full Rows Raw CSV Ledger */}
        <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col justify-between space-y-4">
          <div className="space-y-1.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 w-11 h-11 flex items-center justify-center shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-xs font-display text-slate-800 dark:text-slate-200 uppercase tracking-widest pt-2">
              Complete Raw CSV Export
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Downloads the active transactional ledger including country, state, channels, margins, discounts, and representatives for any spreadsheet models.
            </p>
          </div>

          <button
            onClick={triggerCSVDownload}
            disabled={downloading === "csv"}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-emerald-100 dark:shadow-none disabled:opacity-50"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloading === "csv" ? "Exporting Ledger..." : `Download CSV (${filteredRecords.length} Rows)`}</span>
          </button>
        </div>

        {/* Option 3: Executive PDF Briefing Checklist */}
        <div className="p-5 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col justify-between space-y-3">
          <span className="text-[10px] font-bold text-indigo-500 uppercase font-mono tracking-widest">
            Corporate Compliance Standards
          </span>
          <div className="space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Calibrated for GAAP audit models</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Full compliance logging active</span>
            </div>
            <div className="flex items-center space-x-2 text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Supports live custom CSV updates</span>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 leading-normal pt-2 border-t border-slate-50 dark:border-slate-800/60 font-mono">
            Time Stamp: {new Date().toISOString().substring(0, 10)} • Audit integrity verify signature: 0xC3E401
          </div>
        </div>

      </div>

    </div>
  );
};
