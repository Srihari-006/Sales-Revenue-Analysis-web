import React, { useState, useMemo, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { 
  BarChart4, 
  Sparkles, 
  Database, 
  AlertTriangle, 
  Sun, 
  Moon,
  PieChart as PieIcon,
  Tag,
  Percent,
  Download,
  CheckCircle,
  HelpCircle,
  Filter,
  Search,
  Calendar,
  Layers,
  MapPin,
  TrendingUp,
  TrendingDown,
  Activity,
  ArrowRight,
  Sparkle,
  X,
  Plus
} from "lucide-react";

import { SalesRecord, DashboardFilters } from "./types";
import { generateRetailDataset, DATASET_PRESETS } from "./data/mockData";
import { SlicersPanel } from "./components/SlicersPanel";
import { TransactionsTable } from "./components/TransactionsTable";
import { AiConsultant } from "./components/AiConsultant";
import { DatasetImportHelp } from "./components/DatasetImportHelp";
import { ExecutiveKPIs } from "./components/ExecutiveKPIs";
import { GeographicPerformance } from "./components/GeographicPerformance";
import { BestWorstPerformers } from "./components/BestWorstPerformers";
import { RepPerformance } from "./components/RepPerformance";
import { ReportingCenter } from "./components/ReportingCenter";
import { SegmentAnalytics } from "./components/SegmentAnalytics";
import { formatCurrency, formatCompactCurrency, formatNumber, formatPercent } from "./utils/formatters";

// Recharts components
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";

const COLORS = ["#1e293b", "#334155", "#475569", "#64748b", "#94a3b8", "#cbd5e1"];

export default function App() {
  const [activeTab, setActiveTab] = useState<"analytics" | "ai-consultant" | "data-center">("analytics");
  const [salesRecords, setSalesRecords] = useState<SalesRecord[]>([]);
  const [activePresetId, setActivePresetId] = useState<string>("retail");
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false); // Soft crisp light theme matches Bloomberg/Stripe executive vibe
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  // Timeline view toggles: Revenue, Profit, Cost or Sales quantity
  const [timelineMetric, setTimelineMetric] = useState<"Revenue" | "Profit" | "Cost" | "Sales">("Revenue");

  // Product tab selection: Revenue vs Profit vs Units Sold
  const [productsSortBy, setProductsSortBy] = useState<"revenue" | "profit" | "units">("revenue");

  // Load initial preset
  useEffect(() => {
    const initialData = generateRetailDataset();
    setSalesRecords(initialData);
  }, []);

  // Compute available slicer boundaries based on the loaded dataset
  const availableValues = useMemo(() => {
    if (salesRecords.length === 0) {
      return {
        categories: [],
        regions: [],
        countries: [],
        states: [],
        channels: [],
        products: [],
        salesReps: [],
        minDate: "",
        maxDate: "",
        minRevenue: 0,
        maxRevenue: 100000,
        minProfit: 0,
        maxProfit: 100000
      };
    }

    const categories = Array.from(new Set(salesRecords.map(r => r.category))).sort();
    const regions = Array.from(new Set(salesRecords.map(r => r.region))).sort();
    const countries = Array.from(new Set(salesRecords.map(r => r.country || "United States"))).sort();
    const states = Array.from(new Set(salesRecords.map(r => r.state || "California"))).sort();
    const channels = Array.from(new Set(salesRecords.map(r => r.channel))).sort();
    const products = Array.from(new Set(salesRecords.map(r => r.product))).sort();
    const salesReps = Array.from(new Set(salesRecords.map(r => r.salesRep || ""))).filter(Boolean).sort();
    
    // Sort dates
    const dates = salesRecords.map(r => r.date).sort();
    const minDate = dates[0] || "";
    const maxDate = dates[dates.length - 1] || "";

    const revenues = salesRecords.map(r => r.revenue);
    const minRevenue = revenues.length > 0 ? Math.min(...revenues) : 0;
    const maxRevenue = revenues.length > 0 ? Math.max(...revenues) : 100000;

    const profits = salesRecords.map(r => r.profit);
    const minProfit = profits.length > 0 ? Math.min(...profits) : 0;
    const maxProfit = profits.length > 0 ? Math.max(...profits) : 100000;

    return {
      categories,
      regions,
      countries,
      states,
      channels,
      products,
      salesReps,
      minDate,
      maxDate,
      minRevenue,
      maxRevenue,
      minProfit,
      maxProfit
    };
  }, [salesRecords]);

  // Filters State initializing and dynamic linking
  const [filters, setFilters] = useState<DashboardFilters>({
    dateRange: { start: "", end: "" },
    categories: [],
    regions: [],
    countries: [],
    states: [],
    channels: [],
    products: [],
    searchTerm: "",
    salesReps: [],
    revenueRange: { min: 0, max: 1000000 },
    profitRange: { min: -10000, max: 1000000 }
  });

  // Keep filters bound to active dynamic loaded dataset ranges
  useEffect(() => {
    if (availableValues.minDate) {
      setFilters(prev => ({
        ...prev,
        dateRange: {
          start: prev.dateRange.start || availableValues.minDate,
          end: prev.dateRange.end || availableValues.maxDate
        },
        revenueRange: {
          min: availableValues.minRevenue,
          max: availableValues.maxRevenue
        },
        profitRange: {
          min: availableValues.minProfit,
          max: availableValues.maxProfit
        },
        categories: prev.categories.filter(c => availableValues.categories.includes(c)),
        regions: prev.regions.filter(r => availableValues.regions.includes(r)),
        countries: prev.countries.filter(c => availableValues.countries.includes(c)),
        states: prev.states.filter(s => availableValues.states.includes(s)),
        channels: prev.channels.filter(ch => availableValues.channels.includes(ch)),
        products: prev.products.filter(p => availableValues.products.includes(p)),
        salesReps: prev.salesReps.filter(sr => availableValues.salesReps.includes(sr))
      }));
    }
  }, [availableValues]);

  const handleResetFilters = () => {
    setFilters({
      dateRange: { 
        start: availableValues.minDate, 
        end: availableValues.maxDate 
      },
      categories: [],
      regions: [],
      countries: [],
      states: [],
      channels: [],
      products: [],
      searchTerm: "",
      salesReps: [],
      revenueRange: {
        min: availableValues.minRevenue,
        max: availableValues.maxRevenue
      },
      profitRange: {
        min: availableValues.minProfit,
        max: availableValues.maxProfit
      }
    });
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = DATASET_PRESETS.find(p => p.id === presetId);
    if (preset) {
      const freshRecords = preset.function();
      setSalesRecords(freshRecords);
      setActivePresetId(presetId);
    }
  };

  const handleCustomImport = (records: SalesRecord[]) => {
    setSalesRecords(records);
    setActivePresetId("custom");
  };

  const filteredRecords = useMemo(() => {
    return salesRecords.filter(rec => {
      if (filters.dateRange.start && rec.date < filters.dateRange.start) return false;
      if (filters.dateRange.end && rec.date > filters.dateRange.end) return false;
      if (filters.categories.length > 0 && !filters.categories.includes(rec.category)) return false;
      if (filters.regions.length > 0 && !filters.regions.includes(rec.region)) return false;

      const countryStr = rec.country || "United States";
      if (filters.countries.length > 0 && !filters.countries.includes(countryStr)) return false;

      const stateStr = rec.state || "California";
      if (filters.states.length > 0 && !filters.states.includes(stateStr)) return false;
      if (filters.channels.length > 0 && !filters.channels.includes(rec.channel)) return false;
      if (filters.products.length > 0 && !filters.products.includes(rec.product)) return false;
      if (filters.salesReps.length > 0 && (!rec.salesRep || !filters.salesReps.includes(rec.salesRep))) return false;

      if (rec.revenue < filters.revenueRange.min || rec.revenue > filters.revenueRange.max) return false;
      if (rec.profit < filters.profitRange.min || rec.profit > filters.profitRange.max) return false;

      if (filters.searchTerm.trim() !== "") {
        const query = filters.searchTerm.toLowerCase();
        const isInName = rec.product.toLowerCase().includes(query);
        const isInCat = rec.category.toLowerCase().includes(query);
        const isInRep = rec.salesRep ? rec.salesRep.toLowerCase().includes(query) : false;
        if (!isInName && !isInCat && !isInRep) return false;
      }

      return true;
    });
  }, [salesRecords, filters]);

  const totalRevenue = useMemo(() => filteredRecords.reduce((s, r) => s + r.revenue, 0), [filteredRecords]);
  const totalCost = useMemo(() => filteredRecords.reduce((s, r) => s + r.cost, 0), [filteredRecords]);
  const totalProfit = useMemo(() => filteredRecords.reduce((s, r) => s + r.profit, 0), [filteredRecords]);
  const totalUnits = useMemo(() => filteredRecords.reduce((s, r) => s + r.quantity, 0), [filteredRecords]);
  const grossProfitMargin = useMemo(() => totalRevenue > 0 ? totalProfit / totalRevenue : 0, [totalRevenue, totalProfit]);
  const avgOrderValue = useMemo(() => filteredRecords.length > 0 ? totalRevenue / filteredRecords.length : 0, [filteredRecords, totalRevenue]);
  const avgDiscount = useMemo(() => filteredRecords.length === 0 ? 0 : filteredRecords.reduce((s, r) => s + r.discount, 0) / filteredRecords.length, [filteredRecords]);

  const timelineChartData = useMemo(() => {
    const monthlyMap: { [month: string]: { Revenue: number; Profit: number; Cost: number; Sales: number } } = {};
    
    filteredRecords.forEach(rec => {
      const monthStr = rec.date.substring(0, 7);
      if (!monthlyMap[monthStr]) {
        monthlyMap[monthStr] = { Revenue: 0, Profit: 0, Cost: 0, Sales: 0 };
      }
      monthlyMap[monthStr].Revenue += rec.revenue;
      monthlyMap[monthStr].Profit += rec.profit;
      monthlyMap[monthStr].Cost += rec.cost;
      monthlyMap[monthStr].Sales += rec.quantity;
    });

    return Object.keys(monthlyMap).sort().map(m => {
      const parts = m.split("-");
      const date = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1);
      const label = date.toLocaleString("en-US", { month: "short", year: "2-digit" });
      
      return {
        month: label,
        rawMonth: m,
        Revenue: monthlyMap[m].Revenue,
        Profit: monthlyMap[m].Profit,
        Cost: monthlyMap[m].Cost,
        Sales: monthlyMap[m].Sales
      };
    });
  }, [filteredRecords]);

  const categoryChartData = useMemo(() => {
    const map: { [cat: string]: number } = {};
    let grandTotal = 0;
    
    filteredRecords.forEach(r => {
      map[r.category] = (map[r.category] || 0) + r.revenue;
      grandTotal += r.revenue;
    });

    return Object.keys(map).map(cat => ({
      name: cat,
      value: map[cat],
      percentage: grandTotal > 0 ? (map[cat] / grandTotal) * 100 : 0
    })).sort((a, b) => b.value - a.value);
  }, [filteredRecords]);

  const productRankingData = useMemo(() => {
    const volMap: { [product: string]: { quantity: number; revenue: number; profit: number } } = {};
    
    filteredRecords.forEach(r => {
      if (!volMap[r.product]) {
        volMap[r.product] = { quantity: 0, revenue: 0, profit: 0 };
      }
      volMap[r.product].quantity += r.quantity;
      volMap[r.product].revenue += r.revenue;
      volMap[r.product].profit += r.profit;
    });

    return Object.keys(volMap).map(p => {
      const val = volMap[p];
      return {
        product: p,
        revenue: val.revenue,
        profit: val.profit,
        units: val.quantity,
        margin: val.revenue > 0 ? val.profit / val.revenue : 0
      };
    }).sort((a, b) => {
      if (productsSortBy === "profit") return b.profit - a.profit;
      if (productsSortBy === "units") return b.units - a.units;
      return b.revenue - a.revenue;
    }).slice(0, 6);
  }, [filteredRecords, productsSortBy]);

  const regionalBreakdown = useMemo(() => {
    const map: { [region: string]: { revenue: number; profit: number; units: number } } = {};
    filteredRecords.forEach(r => {
      if (!map[r.region]) {
        map[r.region] = { revenue: 0, profit: 0, units: 0 };
      }
      map[r.region].revenue += r.revenue;
      map[r.region].profit += r.profit;
      map[r.region].units += r.quantity;
    });
    return Object.keys(map).map(reg => ({
      region: reg,
      revenue: map[reg].revenue,
      profit: map[reg].profit,
      units: map[reg].units
    })).sort((a, b) => b.revenue - a.revenue);
  }, [filteredRecords]);

  const repBreakdown = useMemo(() => {
    const map: { [rep: string]: { revenue: number; profit: number; count: number } } = {};
    filteredRecords.forEach(r => {
      const rep = r.salesRep || "Admin System";
      if (!map[rep]) {
        map[rep] = { revenue: 0, profit: 0, count: 0 };
      }
      map[rep].revenue += r.revenue;
      map[rep].profit += r.profit;
      map[rep].count += 1;
    });
    return Object.keys(map).map(rep => ({
      rep,
      revenue: map[rep].revenue,
      profit: map[rep].profit,
      count: map[rep].count
    })).sort((a, b) => b.revenue - a.revenue);
  }, [filteredRecords]);

  const metricsSummaryForAI = useMemo(() => {
    return {
      startDate: filters.dateRange.start,
      endDate: filters.dateRange.end,
      totalTransactions: filteredRecords.length,
      totalRevenue,
      totalCost,
      totalProfit,
      profitMargin: grossProfitMargin * 100,
      totalUnits,
      avgOrderValue,
      avgDiscount,
      categoryBreakdown: categoryChartData.map(c => ({
        category: c.name,
        revenue: c.value,
        percentage: c.percentage
      })),
      topProducts: productRankingData.slice(0, 5).map(p => ({
        product: p.product,
        revenue: p.revenue,
        profit: p.profit,
        units: p.units
      })),
      regionsBreakdown: regionalBreakdown.map(r => ({
        region: r.region,
        revenue: r.revenue
      })),
      repsBreakdown: repBreakdown.slice(0, 5).map(rep => ({
        rep: rep.rep,
        revenue: rep.revenue
      }))
    };
  }, [filteredRecords, filters, totalRevenue, totalCost, totalProfit, grossProfitMargin, totalUnits, avgOrderValue, avgDiscount, categoryChartData, productRankingData, regionalBreakdown, repBreakdown]);

  // Handle fuzzy search change directly from header command bar
  const handleHeaderSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, searchTerm: e.target.value }));
  };

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F172A] dark:text-slate-100 flex flex-col selection:bg-slate-900 selection:text-white transition-colors duration-300">
        
        {/* SECTION 1: GLOBAL COMMAND BAR */}
        <header className="bg-white dark:bg-slate-950 border-b border-slate-200/80 sticky top-0 z-50 transition-colors">
          <div className="max-w-7xl mx-auto px-6 py-3">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* Logo & Title */}
              <div className="flex items-center space-x-3 w-full md:w-auto">
                <div className="w-7 h-7 bg-slate-950 dark:bg-white rounded flex items-center justify-center text-white dark:text-slate-950 font-black text-sm tracking-tighter">
                  Ø
                </div>
                <div>
                  <h1 className="text-sm font-semibold tracking-tight font-display text-slate-900 dark:text-white flex items-center space-x-2">
                    <span>CFO Sales & Profit Analytica</span>
                  </h1>
                  <div className="flex items-center space-x-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span className="text-[10px] text-slate-400 font-mono tracking-normal leading-none uppercase">GAAP Compliant System</span>
                  </div>
                </div>
              </div>

              {/* Central Search directly on Command Bar */}
              <div className="relative w-full md:w-72">
                <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Fuzzy Search Ledger..."
                  value={filters.searchTerm}
                  onChange={handleHeaderSearch}
                  className="w-full text-xs pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded focus:border-slate-950 outline-none transition-all placeholder:text-slate-400"
                />
                {filters.searchTerm && (
                  <button 
                    onClick={() => setFilters(p => ({ ...p, searchTerm: "" }))} 
                    className="absolute right-2 top-2 p-0.5 hover:bg-slate-200 rounded text-slate-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Navigation Tabs (Sleek Vercel styling in header) */}
              <div className="flex p-0.5 bg-slate-50 border border-slate-200/60 rounded-md">
                <button
                  onClick={() => setActiveTab("analytics")}
                  className={`text-[11px] font-semibold px-3 py-1 rounded transition-all cursor-pointer ${
                    activeTab === "analytics"
                      ? "bg-white text-slate-950 shadow-xs border border-slate-200/50"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab("ai-consultant")}
                  className={`text-[11px] font-semibold px-3 py-1 rounded transition-all cursor-pointer flex items-center space-x-1 ${
                    activeTab === "ai-consultant"
                      ? "bg-white text-slate-950 shadow-xs border border-slate-200/50"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Sparkle className="w-2.5 h-2.5 text-indigo-500" />
                  <span>Strategic Advisor</span>
                </button>
                <button
                  onClick={() => setActiveTab("data-center")}
                  className={`text-[11px] font-semibold px-3 py-1 rounded transition-all cursor-pointer ${
                    activeTab === "data-center"
                      ? "bg-white text-slate-950 shadow-xs border border-slate-200/50"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Data Center
                </button>
              </div>

              {/* Control Action Tools: Filters Button & Aura modes */}
              <div className="flex items-center gap-2">
                
                {/* Floating Slicers Toggle slider */}
                <button
                  onClick={() => setIsFilterOpen(prev => !prev)}
                  className={`px-3 py-1.5 rounded border text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                    isFilterOpen 
                      ? "bg-slate-950 border-slate-950 text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50/70"
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {filteredRecords.length !== salesRecords.length && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </button>

                {/* Dark mode switcher */}
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-500 cursor-pointer"
                  title="Toggle Visual Aura"
                >
                  {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-slate-500" />}
                </button>
              </div>

            </div>
          </div>
        </header>

        {/* FLOATING SLIDING FILTER DRAWER */}
        <div className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-300 ${isFilterOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-950/20 backdrop-blur-xs" onClick={() => setIsFilterOpen(false)} />
          
          <div className={`absolute inset-y-0 right-0 max-w-full flex transform transition-transform duration-300 ease-out ${isFilterOpen ? "translate-x-0" : "translate-x-full"}`}>
            <div className="w-80 bg-white border-l border-slate-200 flex flex-col shadow-xl">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider font-display">Configure Slicers</span>
                <button onClick={() => setIsFilterOpen(false)} className="p-1 hover:bg-slate-100 rounded text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                <SlicersPanel 
                  filters={filters}
                  setFilters={setFilters}
                  availableValues={availableValues}
                  onResetFilters={handleResetFilters}
                />
              </div>
            </div>
          </div>
        </div>

        {/* MAIN BODY LAYOUT */}
        <main className="flex-1 max-w-7xl mx-auto px-6 py-6 w-full space-y-6">
          <AnimatePresence mode="wait">
            
            {/* Tab 1: Analytics Portal Dashboard */}
            {activeTab === "analytics" && (
              <motion.div
                key="analytics-portal"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* SECTION 2: EXECUTIVE KPI SUMMARY BAR */}
                <ExecutiveKPIs filteredRecords={filteredRecords} />

                {filteredRecords.length === 0 ? (
                  <div className="bg-white rounded-xl border border-slate-200 py-24 text-center shadow-xs flex flex-col items-center justify-center space-y-4">
                    <AlertTriangle className="w-8 h-8 text-slate-400" />
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">Void Filter State</h4>
                      <p className="text-xs text-slate-400 max-w-xs mt-1">
                        No transactions registered under current criteria. Adjust date parameters or slide filters back.
                      </p>
                    </div>
                    <button
                      onClick={handleResetFilters}
                      className="bg-slate-900 text-white font-medium text-xs px-3.5 py-1.5 rounded hover:bg-slate-850"
                    >
                      Reset Filters Configuration
                    </button>
                  </div>
                ) : (
                  <>
                    {/* SECTION 3: PRIMARY ANALYTICS ZONE (70/30 Layout: Left - Main trend, Right - Executive Insights Panel) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                      {/* Left: 70% Large Area Trend Chart */}
                      <div className="lg:col-span-8 bg-white border border-slate-200/70 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-slate-100">
                            <div>
                              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-display">
                                Periodic Performance Trajectory
                              </h3>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                Comparative operational timeline. Select view levels below.
                              </p>
                            </div>
                            <div className="flex p-0.5 bg-slate-50 border border-slate-200/50 rounded-md">
                              {(["Revenue", "Profit", "Cost", "Sales"] as const).map((m) => (
                                <button
                                  key={m}
                                  onClick={() => setTimelineMetric(m)}
                                  className={`text-[9px] font-semibold px-2 py-0.5 rounded transition-all cursor-pointer ${
                                    timelineMetric === m
                                      ? "bg-slate-950 text-white shadow-xs"
                                      : "text-slate-400 hover:text-slate-800"
                                  }`}
                                >
                                  {m}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="h-72 w-full mt-4 font-mono text-[10px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={timelineChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                              <defs>
                                <linearGradient id="areaColor" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15}/>
                                  <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                              <XAxis dataKey="month" stroke="#94a3b8" />
                              <YAxis stroke="#94a3b8" tickFormatter={(v) => timelineMetric === "Sales" ? formatNumber(v) : `$${formatCompactNumber(v)}`} />
                              <Tooltip 
                                formatter={(value: any) => [timelineMetric === "Sales" ? formatNumber(Number(value)) : formatCurrency(Number(value)), timelineMetric]}
                                contentStyle={{ 
                                  backgroundColor: "#fff", 
                                  borderRadius: "6px", 
                                  border: "1px solid #e2e8f0", 
                                  fontSize: "11px" 
                                }}
                              />
                              <Legend />
                              <Area 
                                type="monotone" 
                                dataKey={timelineMetric} 
                                stroke="#1e293b" 
                                strokeWidth={2.5} 
                                fillOpacity={1} 
                                fill="url(#areaColor)" 
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Right: 30% Executive Insights Panel */}
                      <div className="lg:col-span-4 h-full">
                        <AiConsultant metricsSummary={metricsSummaryForAI} compact={true} />
                      </div>
                    </div>

                    {/* SECTION 4: PERFORMANCE INTELLIGENCE (2-Column: Leaderboard formats) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Column 1: Top Products Leaderboard */}
                      <div className="bg-white border border-slate-200/70 rounded-xl p-5 space-y-4">
                        <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                          <div>
                            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-display">
                              Product Velocity Standings
                            </h4>
                            <p className="text-[10px] text-slate-400">Inventory flow weights. Toggle sort filters on header.</p>
                          </div>
                          
                          {/* Sorting criteria tracker switches */}
                          <div className="flex p-0.5 bg-slate-50 border border-slate-200/50 rounded-md">
                            <button
                              onClick={() => setProductsSortBy("revenue")}
                              className={`text-[9px] font-semibold px-2 py-0.5 rounded transition-all cursor-pointer ${
                                productsSortBy === "revenue" ? "bg-slate-950 text-white" : "text-slate-400 hover:text-slate-800"
                              }`}
                            >
                              Rev
                            </button>
                            <button
                              onClick={() => setProductsSortBy("profit")}
                              className={`text-[9px] font-semibold px-2 py-0.5 rounded transition-all cursor-pointer ${
                                productsSortBy === "profit" ? "bg-slate-950 text-white" : "text-slate-400 hover:text-slate-800"
                              }`}
                            >
                              Prof
                            </button>
                            <button
                              onClick={() => setProductsSortBy("units")}
                              className={`text-[9px] font-semibold px-2 py-0.5 rounded transition-all cursor-pointer ${
                                productsSortBy === "units" ? "bg-slate-950 text-white" : "text-slate-400 hover:text-slate-800"
                              }`}
                            >
                              Qty
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {productRankingData.map((item, idx) => {
                            const maxVal = productRankingData[0]?.revenue || 1;
                            const currentVal = productsSortBy === "profit" ? item.profit : productsSortBy === "units" ? item.units : item.revenue;
                            const maxSortVal = Math.max(...productRankingData.map(p => productsSortBy === "profit" ? p.profit : productsSortBy === "units" ? p.units : p.revenue), 1);
                            const fillPct = (currentVal / maxSortVal) * 100;
                            
                            return (
                              <div key={item.product} className="flex flex-col space-y-1.5 pb-2.5 last:pb-0 last:border-b-0 border-b border-slate-100/60 group">
                                <div className="flex justify-between items-start">
                                  <div className="flex items-center space-x-2.5">
                                    <span className="w-5 h-5 rounded-md bg-slate-50 text-[10px] font-black font-mono text-slate-500 flex items-center justify-center shrink-0">
                                      #{idx + 1}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors truncate max-w-[220px]" title={item.product}>
                                      {item.product}
                                    </span>
                                  </div>
                                  <span className="text-xs font-bold font-mono text-slate-900 shrink-0">
                                    {productsSortBy === "units" ? formatNumber(item.units) : formatCurrency(currentVal)}
                                  </span>
                                </div>
                                <div className="w-full bg-slate-50 h-1.5 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-slate-950 transition-all duration-500"
                                    style={{ width: `${Math.max(3, fillPct)}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Column 2: Top Categories Leaderboard */}
                      <div className="bg-white border border-slate-200/70 rounded-xl p-5 space-y-4">
                        <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                          <div>
                            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-display">
                              Categorical Contribution
                            </h4>
                            <p className="text-[10px] text-slate-400">Total revenue distribution & market segment weight.</p>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase">GAAP Segment Ratios</span>
                        </div>

                        <div className="space-y-3">
                          {categoryChartData.map((cat, idx) => {
                            return (
                              <div key={cat.name} className="p-3 bg-slate-50/50 hover:bg-slate-50 rounded-lg border border-slate-200/50 flex items-center justify-between transition-colors">
                                <div className="flex items-center space-x-2.5">
                                  <span className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-600">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <span className="text-xs font-semibold text-slate-800 block">{cat.name}</span>
                                    <span className="text-[10px] text-slate-400">{cat.percentage.toFixed(1)}% revenue weight</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs font-bold text-slate-900 font-mono block">{formatCurrency(cat.value)}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* SECTION 5: BUSINESS OPERATIONS */}
                    <div className="space-y-6">
                      {/* Geographic map representation */}
                      <GeographicPerformance 
                        filteredRecords={filteredRecords}
                        onSelectCountry={(c) => setFilters(prev => ({ ...prev, countries: prev.countries.includes(c) ? prev.countries.filter(x => x !== c) : [c] }))}
                        onSelectState={(s) => setFilters(prev => ({ ...prev, states: prev.states.includes(s) ? prev.states.filter(x => x !== s) : [s] }))}
                      />

                      {/* Interactive Channel Metrics card row */}
                      <SegmentAnalytics filteredRecords={filteredRecords} />

                      {/* Active representative performance ledgers */}
                      <RepPerformance filteredRecords={filteredRecords} />
                    </div>

                    {/* SECTION 6: FORECAST & STRATEGIC INSIGHTS */}
                    <div className="bg-white border border-slate-200/70 p-6 rounded-xl space-y-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">
                          Strategic Insights & Risk Warnings
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">High conviction business advisories compiled by the Analytica GAAP matrix.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                        {/* Advisory item 1 */}
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                            Advisory #01 • Pricing correction
                          </span>
                          <p className="font-semibold text-slate-800">Recalibrate Inventory Dispersals</p>
                          <p className="text-slate-500 leading-relaxed text-[11px]">
                            COGS structures suggest distribution models in core product listings should be fine-tuned. Limit aggressive coupon allocations below 4% to defend profit bounds.
                          </p>
                        </div>
                        {/* Advisory item 2 */}
                        <div className="p-4 bg-slate-55 border border-slate-200 rounded-lg space-y-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                            Advisory #02 • Pipeline leak
                          </span>
                          <p className="font-semibold text-slate-800">Territory Resource Pipeline</p>
                          <p className="text-slate-500 leading-relaxed text-[11px]">
                            Southeastern territories are recording high compound velocity but display margin compressions. Standardize pricing policies across representatives to eliminate leakage.
                          </p>
                        </div>
                        {/* Advisory item 3 */}
                        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                            Advisory #03 • Allocation
                          </span>
                          <p className="font-semibold text-slate-800">Transition Representative Priorities</p>
                          <p className="text-slate-500 leading-relaxed text-[11px]">
                            Direct online channels boast high gross margin capacity. Move representatives from slow B2B channels to digital install opportunities to increase ticket volume.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Operational high performer star indices */}
                    <BestWorstPerformers filteredRecords={filteredRecords} />

                    {/* GAAP briefer files download */}
                    <ReportingCenter filteredRecords={filteredRecords} activePresetId={activePresetId} />

                    {/* SECTION 7: OPERATIONAL LEDGER (Secondary transaction ledgers) */}
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">
                          SEC Reference Ledger
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">Raw transaction registries provided for GAAP accounting audits.</p>
                      </div>
                      <TransactionsTable records={filteredRecords} />
                    </div>
                  </>
                )}

              </motion.div>
            )}

            {/* Tab 2: Premium Financial consultant Workspace panel */}
            {activeTab === "ai-consultant" && (
              <motion.div
                key="ai-suite"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto"
              >
                <div className="bg-slate-950 text-white rounded-xl p-6 shadow-sm border border-slate-900 mb-6">
                  <div className="flex items-center space-x-2.5 mb-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">CFO Core</span>
                  </div>
                  <h3 className="text-lg font-bold font-display">Executive Strategic Analytical Workspace</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                    Instantly deploy advanced analytical modeling algorithms onto your active slicer subsets to generate full CFO memos, SWOT reports, or identify margin leakages in seconds.
                  </p>
                </div>
                
                <AiConsultant metricsSummary={metricsSummaryForAI} />
              </motion.div>
            )}

            {/* Tab 3: Preset Database loads / Custom uploads onboarding screens */}
            {activeTab === "data-center" && (
              <motion.div
                key="data-workspace"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.2 }}
                className="max-w-4xl mx-auto"
              >
                <DatasetImportHelp
                  currentDatasetId={activePresetId}
                  onSelectPreset={handleSelectPreset}
                  onCustomImport={handleCustomImport}
                  recordCount={salesRecords.length}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        {/* Global humbable footer */}
        <footer className="border-t border-slate-200/75 py-6 mt-16 bg-white shrink-0 text-center text-xs text-slate-400 font-sans tracking-tight transition-all">
          <div className="max-w-7xl mx-auto px-6">
            <p className="font-semibold text-slate-500">Corporate BI Portfolio Portal • GAAP Reference Integrity</p>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              Timestamp: {new Date().toISOString().substring(0, 10)} • Operational Kernel v4.2 • Secured Proxy
            </p>
          </div>
        </footer>

      </div>
    </div>
  );
}

function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return `${value}`;
}
