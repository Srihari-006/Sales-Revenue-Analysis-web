import React, { useState } from "react";
import { 
  Filter, 
  Calendar, 
  Search, 
  RefreshCw, 
  Layers, 
  MapPin, 
  Radio, 
  Users, 
  Globe, 
  Map, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp,
  Sliders,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { DashboardFilters } from "../types";
import { formatCurrency } from "../utils/formatters";

interface Props {
  filters: DashboardFilters;
  setFilters: React.Dispatch<React.SetStateAction<DashboardFilters>>;
  availableValues: {
    categories: string[];
    regions: string[];
    countries: string[];
    states: string[];
    channels: string[];
    products: string[];
    salesReps: string[];
    minDate: string;
    maxDate: string;
    minRevenue: number;
    maxRevenue: number;
    minProfit: number;
    maxProfit: number;
  };
  onResetFilters: () => void;
}

export const SlicersPanel: React.FC<Props> = ({
  filters,
  setFilters,
  availableValues,
  onResetFilters,
}) => {
  const [collapsedSections, setCollapsedSections] = useState<{[key: string]: boolean}>({
    search: false,
    date: false,
    category: false,
    channel: false,
    region: false,
    country: true, // collapsed by default for UI density
    state: true,   // collapsed by default for UI density
    product: true, // collapsed by default for UI density
    reps: false,
    ranges: false
  });

  const toggleSection = (section: string) => {
    setCollapsedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, searchTerm: e.target.value }));
  };

  const handleDateChange = (field: "start" | "end", val: string) => {
    setFilters(prev => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [field]: val,
      },
    }));
  };

  const handleMultiSelectToggle = (
    field: "categories" | "regions" | "countries" | "states" | "channels" | "salesReps" | "products", 
    value: string
  ) => {
    setFilters(prev => {
      const list = prev[field] || [];
      if (list.includes(value)) {
        return { ...prev, [field]: list.filter(item => item !== value) };
      } else {
        return { ...prev, [field]: [...list, value] };
      }
    });
  };

  const handleRangeChange = (field: "revenueRange" | "profitRange", limit: "min" | "max", val: number) => {
    setFilters(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [limit]: val
      }
    }));
  };

  // Helper to check if any filters are active
  const isFiltered = 
    filters.searchTerm.trim() !== "" ||
    filters.categories.length > 0 ||
    filters.regions.length > 0 ||
    filters.countries.length > 0 ||
    filters.states.length > 0 ||
    filters.channels.length > 0 ||
    filters.products.length > 0 ||
    filters.salesReps.length > 0 ||
    filters.dateRange.start !== availableValues.minDate ||
    filters.dateRange.end !== availableValues.maxDate ||
    filters.revenueRange.min > availableValues.minRevenue ||
    filters.revenueRange.max < availableValues.maxRevenue ||
    filters.profitRange.min > availableValues.minProfit ||
    filters.profitRange.max < availableValues.maxProfit;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-5 space-y-5">
      
      {/* Panel title */}
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-50 dark:border-slate-800">
        <div className="flex items-center space-x-2 text-slate-800 dark:text-white">
          <Filter className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <h4 className="font-bold text-sm font-display uppercase tracking-wider">Slicers & Controls</h4>
        </div>
        {isFiltered && (
          <button
            onClick={onResetFilters}
            className="text-[10px] flex items-center space-x-1.5 text-indigo-500 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 font-bold uppercase transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3 anim-spin-once" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      <div className="space-y-4 max-h-[750px] overflow-y-auto pr-1">

        {/* 1. Product Text Fuzzy search */}
        <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
          <button 
            onClick={() => toggleSection("search")}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
          >
            <span className="flex items-center space-x-1.5">
              <Search className="w-3.5 h-3.5" />
              <span>Fuzzy Item Filter</span>
            </span>
            {collapsedSections.search ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          
          {!collapsedSections.search && (
            <div className="relative pt-1">
              <input
                type="text"
                placeholder="Product, representative or class..."
                value={filters.searchTerm}
                onChange={handleSearchChange}
                className="w-full text-xs pl-8 pr-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all placeholder:text-slate-400 dark:text-white"
              />
              <Search className="absolute left-2.5 top-3 w-3.5 h-3.5 text-slate-400" />
            </div>
          )}
        </div>

        {/* 2. Min & Max Date Limits */}
        <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
          <button 
            onClick={() => toggleSection("date")}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
          >
            <span className="flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Date Limits</span>
            </span>
            {collapsedSections.date ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          
          {!collapsedSections.date && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="space-y-1">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider font-semibold">From</span>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  min={availableValues.minDate}
                  max={availableValues.maxDate}
                  onChange={(e) => handleDateChange("start", e.target.value)}
                  className="w-full text-[10px] p-2 bg-slate-50 dark:bg-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg focus:border-indigo-500 outline-none transition-colors"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-wider font-semibold">To</span>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  min={availableValues.minDate}
                  max={availableValues.maxDate}
                  onChange={(e) => handleDateChange("end", e.target.value)}
                  className="w-full text-[10px] p-2 bg-slate-50 dark:bg-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-lg focus:border-indigo-500 outline-none transition-colors"
                />
              </div>
            </div>
          )}
        </div>

        {/* 3. Product Categories multi-select */}
        <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
          <button 
            onClick={() => toggleSection("category")}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
          >
            <span className="flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Product Categories</span>
            </span>
            {collapsedSections.category ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          
          {!collapsedSections.category && (
            <div className="flex flex-wrap gap-1 pt-1">
              {availableValues.categories.map((cat) => {
                const isSelected = filters.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => handleMultiSelectToggle("categories", cat)}
                    className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Distribution channels multi-select */}
        <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
          <button 
            onClick={() => toggleSection("channel")}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
          >
            <span className="flex items-center space-x-1.5">
              <Radio className="w-3.5 h-3.5" />
              <span>Distribution Channels</span>
            </span>
            {collapsedSections.channel ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          
          {!collapsedSections.channel && (
            <div className="space-y-1.5 pt-1">
              {availableValues.channels.map((chan) => {
                const isSelected = filters.channels.includes(chan);
                return (
                  <button
                    key={chan}
                    onClick={() => handleMultiSelectToggle("channels", chan)}
                    className="w-full text-left text-[11px] px-2.5 py-1.5 rounded-lg flex items-center justify-between border border-slate-50 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-950 hover:bg-slate-100/50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span className={isSelected ? "font-semibold text-indigo-600 dark:text-indigo-400" : "text-slate-600 dark:text-slate-300"}>
                      {chan}
                    </span>
                    <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors shrink-0 ${
                      isSelected ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    }`}>
                      {isSelected && <span className="text-[8px] font-bold">✓</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. Geographic regions */}
        <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
          <button 
            onClick={() => toggleSection("region")}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
          >
            <span className="flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Operational Regions</span>
            </span>
            {collapsedSections.region ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          
          {!collapsedSections.region && (
            <div className="flex flex-wrap gap-1 pt-1">
              {availableValues.regions.map((reg) => {
                const isSelected = filters.regions.includes(reg);
                return (
                  <button
                    key={reg}
                    onClick={() => handleMultiSelectToggle("regions", reg)}
                    className={`text-[10px] px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                      isSelected
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                        : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {reg}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 6. Countries map (collapsible) */}
        {availableValues.countries.length > 0 && (
          <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
            <button 
              onClick={() => toggleSection("country")}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
            >
              <span className="flex items-center space-x-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Countries list ({availableValues.countries.length})</span>
              </span>
              {collapsedSections.country ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            
            {!collapsedSections.country && (
              <div className="flex flex-wrap gap-1 pt-1 max-h-32 overflow-y-auto pr-1">
                {availableValues.countries.map((c) => {
                  const isSelected = filters.countries.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => handleMultiSelectToggle("countries", c)}
                      className={`text-[9px] px-2 py-0.5 rounded border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-violet-600 border-violet-600 text-white"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 7. States list (collapsible) */}
        {availableValues.states.length > 0 && (
          <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
            <button 
              onClick={() => toggleSection("state")}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
            >
              <span className="flex items-center space-x-1.5">
                <Map className="w-3.5 h-3.5" />
                <span>States / Provinces ({availableValues.states.length})</span>
              </span>
              {collapsedSections.state ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            
            {!collapsedSections.state && (
              <div className="flex flex-wrap gap-1 pt-1 max-h-36 overflow-y-auto pr-1">
                {availableValues.states.map((st) => {
                  const isSelected = filters.states.includes(st);
                  return (
                    <button
                      key={st}
                      onClick={() => handleMultiSelectToggle("states", st)}
                      className={`text-[9px] px-2 py-0.5 rounded border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-pink-600 border-pink-600 text-white"
                          : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 8. Products lists (collapsible) */}
        {availableValues.products.length > 0 && (
          <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
            <button 
              onClick={() => toggleSection("product")}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
            >
              <span className="flex items-center space-x-1.5">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Product Items</span>
              </span>
              {collapsedSections.product ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            
            {!collapsedSections.product && (
              <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                {availableValues.products.map((p) => {
                  const isSelected = filters.products.includes(p);
                  return (
                    <button
                      key={p}
                      onClick={() => handleMultiSelectToggle("products", p)}
                      className={`w-full text-left text-[10px] p-1 rounded transition-colors flex items-center space-x-1.5 truncate ${
                        isSelected ? "bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 font-bold" : "text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                      }`}
                      title={p}
                    >
                      <span className={`w-1 h-1 rounded-full shrink-0 ${isSelected ? "bg-indigo-500" : "bg-slate-300"}`} />
                      <span className="truncate">{p}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 9. Sales Representative Selection list */}
        {availableValues.salesReps.length > 0 && (
          <div className="space-y-1.5 border-b border-slate-50 dark:border-slate-800/55 pb-3">
            <button 
              onClick={() => toggleSection("reps")}
              className="w-full flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest text-left"
            >
              <span className="flex items-center space-x-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Sales Personnel</span>
              </span>
              {collapsedSections.reps ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            
            {!collapsedSections.reps && (
              <div className="space-y-1 pt-1 max-h-32 overflow-y-auto pr-1">
                {availableValues.salesReps.map((rep) => {
                  const isSelected = filters.salesReps.includes(rep);
                  return (
                    <button
                      key={rep}
                      onClick={() => handleMultiSelectToggle("salesReps", rep)}
                      className={`w-full text-left text-[10px] p-1 rounded transition-colors flex items-center space-x-1.5 ${
                        isSelected ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 font-bold" : "text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`w-1 h-1 rounded-full shrink-0 ${isSelected ? "bg-emerald-500" : "bg-slate-300"}`} />
                      <span>{rep}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 10. Financial ranges sliders (Revenue and Profit range filters) */}
        {!collapsedSections.ranges && (
          <div className="space-y-3.5 pt-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center space-x-1">
              <Sliders className="w-3 h-3 text-indigo-500" />
              <span>Value Slicers Ranges</span>
            </span>

            {/* Revenue Slider Block */}
            <div className="space-y-1.5 text-[10px]">
              <div className="flex justify-between items-center text-slate-500">
                <span className="font-semibold flex items-center text-slate-700 dark:text-slate-300">
                  <DollarSign className="w-3 h-3 text-emerald-500" /> Revenue Range
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="range"
                    min={availableValues.minRevenue}
                    max={availableValues.maxRevenue}
                    value={filters.revenueRange.min}
                    onChange={(e) => handleRangeChange("revenueRange", "min", Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
                <div className="flex justify-between font-mono text-[9px] text-slate-400">
                  <span>Min: {formatCurrency(filters.revenueRange.min)}</span>
                  <span>Max: {formatCurrency(filters.revenueRange.max)}</span>
                </div>
              </div>
            </div>

            {/* Profit Slider Block */}
            <div className="space-y-1.5 text-[10px]">
              <div className="flex justify-between items-center text-slate-500">
                <span className="font-semibold flex items-center text-slate-700 dark:text-slate-300">
                  <TrendingUp className="w-3 h-3 text-indigo-500" /> Profit Range
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="range"
                    min={availableValues.minProfit}
                    max={availableValues.maxProfit}
                    value={filters.profitRange.min}
                    onChange={(e) => handleRangeChange("profitRange", "min", Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
                <div className="flex justify-between font-mono text-[9px] text-slate-400">
                  <span>Min: {formatCurrency(filters.profitRange.min)}</span>
                  <span>Max: {formatCurrency(filters.profitRange.max)}</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
};
