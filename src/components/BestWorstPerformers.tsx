import React, { useMemo } from "react";
import { 
  CheckCircle, 
  AlertTriangle, 
  Sparkles, 
  Award, 
  TrendingDown, 
  TrendingUp, 
  AlertCircle
} from "lucide-react";
import { SalesRecord } from "../types";
import { formatCurrency, formatPercent } from "../utils/formatters";

interface Props {
  filteredRecords: SalesRecord[];
}

interface PerformanceTuple {
  name: string;
  metric: number;
}

export const BestWorstPerformers: React.FC<Props> = ({ filteredRecords }) => {
  const audit = useMemo(() => {
    if (filteredRecords.length === 0) {
      return null;
    }

    // Maps for aggregation
    const productRevs: { [key: string]: number } = {};
    const categoryRevs: { [key: string]: number } = {};
    const regionRevs: { [key: string]: number } = {};
    const repRevs: { [key: string]: number } = {};

    const productMargins: { [key: string]: { rev: number; cost: number } } = {};
    const categoryMargins: { [key: string]: { rev: number; cost: number } } = {};

    filteredRecords.forEach(r => {
      productRevs[r.product] = (productRevs[r.product] || 0) + r.revenue;
      categoryRevs[r.category] = (categoryRevs[r.category] || 0) + r.revenue;
      regionRevs[r.region] = (regionRevs[r.region] || 0) + r.revenue;
      
      const repName = r.salesRep || "Admin System";
      repRevs[repName] = (repRevs[repName] || 0) + r.revenue;

      if (!productMargins[r.product]) productMargins[r.product] = { rev: 0, cost: 0 };
      productMargins[r.product].rev += r.revenue;
      productMargins[r.product].cost += r.cost;

      if (!categoryMargins[r.category]) categoryMargins[r.category] = { rev: 0, cost: 0 };
      categoryMargins[r.category].rev += r.revenue;
      categoryMargins[r.category].cost += r.cost;
    });

    // Helper to extract top and bottom from simple map
    const getBestWorst = (map: { [key: string]: number }): { best: PerformanceTuple; worst: PerformanceTuple } => {
      const list = Object.keys(map).map(k => ({ name: k, metric: map[k] }));
      list.sort((a, b) => b.metric - a.metric);
      
      const best = list[0] || { name: "N/A", metric: 0 };
      const worst = list[list.length - 1] || { name: "N/A", metric: 0 };
      
      return { best, worst };
    };

    const products = getBestWorst(productRevs);
    const categories = getBestWorst(categoryRevs);
    const regions = getBestWorst(regionRevs);
    const reps = getBestWorst(repRevs);

    // Margins calculations
    const productMarginList = Object.keys(productMargins).map(name => {
      const r = productMargins[name];
      const margin = r.rev > 0 ? (r.rev - r.cost) / r.rev : 0;
      return { name, margin };
    });
    productMarginList.sort((a, b) => b.margin - a.margin);
    const bestMarginProd = productMarginList[0] || { name: "N/A", margin: 0 };
    const worstMarginProd = productMarginList[productMarginList.length - 1] || { name: "N/A", margin: 0 };

    return {
      bestProd: products.best,
      worstProd: products.worst,
      bestCat: categories.best,
      worstCat: categories.worst,
      bestReg: regions.best,
      worstReg: regions.worst,
      bestRep: reps.best,
      worstRep: reps.worst,
      bestMarginProd,
      worstMarginProd
    };
  }, [filteredRecords]);

  if (!audit) return null;

  return (
    <div className="space-y-6">
      
      <div className="flex justify-between items-center pb-2 border-b border-slate-50 dark:border-slate-800">
        <div>
          <h4 className="font-bold text-slate-800 dark:text-white text-sm font-display uppercase tracking-wider flex items-center space-x-1.5">
            <Award className="w-5 h-5 text-indigo-500" />
            <span>High Performer vs Risk Audit Center</span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time corporate performance vectors. Flagging star categories and margin leakage points.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Column 1: Star Performers (Green Theme) */}
        <div className="bg-gradient-to-br from-white to-emerald-50/10 dark:from-slate-900 dark:to-slate-900/60 border border-emerald-100/60 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle className="w-5 h-5" />
            <h4 className="font-bold text-sm font-display uppercase tracking-wider">Operational Stars (Top Vectors)</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="bg-white dark:bg-slate-950 p-4 border border-emerald-50 dark:border-emerald-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">Top Product (Sales)</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 line-clamp-1" title={audit.bestProd.name}>
                {audit.bestProd.name}
              </h5>
              <p className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400">
                {formatCurrency(audit.bestProd.metric)} generated
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4 border border-emerald-50 dark:border-emerald-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">Top Category</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {audit.bestCat.name}
              </h5>
              <p className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400">
                {formatCurrency(audit.bestCat.metric)} peak sales
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4 border border-emerald-50 dark:border-emerald-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">Top Territory (Sales)</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {audit.bestReg.name}
              </h5>
              <p className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400">
                {formatCurrency(audit.bestReg.metric)} capital flow
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4 border border-emerald-50 dark:border-emerald-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-600 dark:text-emerald-400">Top Representative</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {audit.bestRep.name}
              </h5>
              <p className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400">
                {formatCurrency(audit.bestRep.metric)} closed
              </p>
            </div>

          </div>

          <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/40 rounded-xl text-[11px] text-emerald-950 dark:text-emerald-300 flex items-start space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 animate-spin-slow" />
            <p className="leading-relaxed">
              <strong>Asset allocation rule:</strong> Star vector products should receive premium marketing budget and higher regional distribution frequency. Keep discount limits below 5% for top categories.
            </p>
          </div>
        </div>

        {/* Column 2: Leakage / Lowest Vectors (Rose Red Theme) */}
        <div className="bg-gradient-to-br from-white to-rose-50/10 dark:from-slate-900 dark:to-slate-900/60 border border-rose-100/60 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-rose-700 dark:text-rose-400">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
            <h4 className="font-bold text-sm font-display uppercase tracking-wider">Margin Leakage & Lowest Performers</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="bg-white dark:bg-slate-950 p-4 border border-rose-50 dark:border-rose-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-rose-600 dark:text-rose-400">Lowest Product (Sales)</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 line-clamp-1" title={audit.worstProd.name}>
                {audit.worstProd.name}
              </h5>
              <p className="text-xs font-bold font-mono text-rose-700 dark:text-rose-400">
                {formatCurrency(audit.worstProd.metric)} generated
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4 border border-rose-50 dark:border-rose-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-rose-600 dark:text-rose-400">Weakest Category</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {audit.worstCat.name}
              </h5>
              <p className="text-xs font-bold font-mono text-rose-700 dark:text-rose-400">
                {formatCurrency(audit.worstCat.metric)} generated
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4 border border-rose-50 dark:border-rose-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-rose-600 dark:text-rose-400">Weakest Territory</span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {audit.worstReg.name}
              </h5>
              <p className="text-xs font-bold font-mono text-rose-700 dark:text-rose-400">
                {formatCurrency(audit.worstReg.metric)} footprint
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 p-4 border border-rose-50 dark:border-rose-950/20 rounded-xl space-y-1.5 shadow-sm">
              <span className="text-[9px] uppercase font-bold tracking-wider text-rose-700 dark:text-rose-400 flex items-center space-x-1">
                <span>Leaking Margin</span>
                <AlertCircle className="w-3 h-3 text-rose-500" />
              </span>
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-200 line-clamp-1" title={audit.worstMarginProd.name}>
                {audit.worstMarginProd.name}
              </h5>
              <p className="text-xs font-bold font-mono text-rose-700 dark:text-rose-400">
                {formatPercent(audit.worstMarginProd.margin)} net margin!
              </p>
            </div>

          </div>

          <div className="p-3 bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100/50 dark:border-rose-900/40 rounded-xl text-[11px] text-rose-950 dark:text-rose-300 flex items-start space-x-2">
            <TrendingDown className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Risk Warning:</strong> Critical margin compression detected in <strong>{audit.worstMarginProd.name}</strong>. Inspect discount schedules or audit COGS profiles immediately to preserve net liquidity.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
