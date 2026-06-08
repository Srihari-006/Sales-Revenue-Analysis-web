import React, { useState } from "react";
import { Upload, Database, Layers, Copy, Check, FileSpreadsheet, Sparkles, BookOpen, ChevronRight, Activity } from "lucide-react";
import { DATASET_PRESETS } from "../data/mockData";
import { parseCSVToSales } from "../utils/csvParser";
import { SalesRecord } from "../types";

interface Props {
  currentDatasetId: string;
  onSelectPreset: (presetId: string) => void;
  onCustomImport: (records: SalesRecord[]) => void;
  recordCount: number;
}

export const DatasetImportHelp: React.FC<Props> = ({
  currentDatasetId,
  onSelectPreset,
  onCustomImport,
  recordCount,
}) => {
  const [pasteText, setPasteText] = useState("");
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const parsed = parseCSVToSales(text);
        if (parsed.length > 0) {
          onCustomImport(parsed);
          setPasteText("");
          setShowPasteBox(false);
        } else {
          alert("Unable to parse sales rows. Please verify headers matches 'date', 'product', 'quantity', 'price' etc.");
        }
      }
    };
    reader.readAsText(file);
  };

  const handlePasteSubmit = () => {
    if (!pasteText.trim()) return;
    const parsed = parseCSVToSales(pasteText);
    if (parsed.length > 0) {
      onCustomImport(parsed);
      setPasteText("");
      setShowPasteBox(false);
    } else {
      alert("Invalid format. Make sure pasted data includes standard CSV headers and non-empty rows.");
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          const parsed = parseCSVToSales(text);
          if (parsed.length > 0) {
            onCustomImport(parsed);
          } else {
            alert("No rows found. Ensure CSV contains column mappings.");
          }
        }
      };
      reader.readAsText(file);
    }
  };

  const sampleCSVTemplate = `Date,Product,Category,Region,Channel,Quantity,UnitPrice,Discount,Cost,SalesRep
2026-06-01,Optima Solar Panel,Solar Panels,US East,B2B Distribution,12,320,0.1,2100,Alex Mercer
2026-06-02,Helio Solar Panel,Solar Panels,US West,Direct Installers,8,410,0.05,1800,Sarah Jenkins`;

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(sampleCSVTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="data-import-card" className="bg-white rounded-xl border border-slate-200/70 p-6 shadow-sm space-y-6">
      
      {/* Top Banner: Vercel style metadata info bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 bg-slate-50 border border-slate-200/60 rounded-lg gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-mono">
              ACTIVE LEDGER
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5">
              {currentDatasetId === "custom" 
                ? "Custom Ledger (Imported)" 
                : DATASET_PRESETS.find(p => p.id === currentDatasetId)?.name}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono">
          <Activity className="w-3.5 h-3.5 text-slate-400" />
          <span><strong className="text-slate-800 font-semibold">{recordCount}</strong> compiled rows</span>
        </div>
      </div>

      {/* Preset segment selector - linear/stripe styling */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Layers className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-800 tracking-tight uppercase">
            Demo Segments
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DATASET_PRESETS.map((preset) => {
            const isActive = currentDatasetId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset.id)}
                className={`text-left p-4 rounded-lg border transition-all text-xs flex flex-col justify-between cursor-pointer group ${
                  isActive
                    ? "bg-slate-950 border-slate-950 text-white shadow-xs"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50/50 hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`font-semibold tracking-tight ${isActive ? "text-slate-100" : "text-slate-800"}`}>
                      {preset.industry}
                    </span>
                    {isActive ? (
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">
                        active
                      </span>
                    ) : (
                      <span className="text-[10px] uppercase font-mono text-slate-400 group-hover:text-slate-600">
                        load
                      </span>
                    )}
                  </div>
                  <p className={`text-[11px] mt-1 line-clamp-1 ${isActive ? "text-slate-300" : "text-slate-500"}`}>
                    {preset.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Modern, sleek drag drop area like Linear */}
      <div className="space-y-3 pt-4 border-t border-slate-200/50">
        <div className="flex items-center space-x-2">
          <Upload className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-800 tracking-tight uppercase">
            Ingest Custom Ledger
          </span>
        </div>

        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
            dragActive 
              ? "border-indigo-500 bg-indigo-50/20" 
              : "border-slate-200 bg-slate-50/30 hover:bg-slate-50/70 hover:border-slate-300"
          }`}
        >
          <div className="flex flex-col items-center justify-center space-y-3">
            <Upload className="w-5 h-5 text-slate-400" />
            <div className="space-y-0.5">
              <p className="text-xs font-medium text-slate-700">
                Drag sample reports here or Click to upload
              </p>
              <p className="text-[10px] text-slate-400">
                Supports standard CSV text logs with header indicator rows.
              </p>
            </div>
            
            <label className="bg-slate-900 hover:bg-slate-800 text-white rounded px-3 py-1.5 font-medium text-[11px] tracking-tight transition-colors cursor-pointer inline-block mt-1">
              <span>Choose local file</span>
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="text-center pt-1">
          <button
            onClick={() => setShowPasteBox(prev => !prev)}
            className="text-[10px] font-medium text-slate-400 hover:text-slate-800 transition-colors uppercase tracking-wider font-mono cursor-pointer"
          >
            {showPasteBox ? "Close clipboard importer [-]" : "Open Excel clipboard importer [+]"}
          </button>
        </div>

        {showPasteBox && (
          <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-200/70">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono flex items-center space-x-1">
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-400" />
                <span>Text Grid Input</span>
              </span>
              <button
                onClick={handleCopyTemplate}
                className="text-[10px] font-medium text-indigo-600 hover:text-indigo-700 flex items-center space-x-1"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? "Copied Example" : "Copy Template Structure"}</span>
              </button>
            </div>
            
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`Date,Product,Category,Region,Channel,Quantity,UnitPrice,Discount,Cost,SalesRep\n2026-06-01,Premium Service,Subscription,EMEA,Direct,1,4500,0,1800,Marcus Aurelius`}
              className="w-full h-32 text-xs p-3 font-mono bg-white border border-slate-200/80 rounded outline-none focus:border-slate-950 transition-colors"
            />
            
            <div className="flex justify-end gap-2 text-[11px] font-medium">
              <button
                onClick={() => {
                  setPasteText("");
                  setShowPasteBox(false);
                }}
                className="px-2.5 py-1 text-slate-500 hover:bg-slate-200/55 rounded transition-colors"
              >
                Close
              </button>
              <button
                onClick={handlePasteSubmit}
                className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded transition-colors cursor-pointer"
              >
                Compile Rows
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Corporate Guidance */}
      <div className="p-4 rounded-lg bg-slate-50/50 border border-slate-200/60 flex items-start space-x-3">
        <BookOpen className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
            Operational Accounting Model
          </p>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            By analyzing product sales logs, discounts, and real production costs, this dashboard demonstrates how margin variance affects net profit. Use the integrated financial reporting tools in the workspace to evaluate custom ledgers.
          </p>
        </div>
      </div>
    </div>
  );
};
