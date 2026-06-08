import React, { useMemo, useState } from "react";
import { 
  Building, 
  Layers, 
  BarChart4, 
  Radio, 
  ArrowRight, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle 
} from "lucide-react";
import { SalesRecord } from "../types";
import { formatCurrency, formatCompactCurrency, formatNumber, formatPercent } from "../utils/formatters";

interface Props {
  filteredRecords: SalesRecord[];
}

export const SegmentAnalytics: React.FC<Props> = ({ filteredRecords }) => {
  const [segmentTab, setSegmentTab] = useState<"channel" | "category">("channel");

  // Compile detailed Channel KPIs
  const channelsKPIs = useMemo(() => {
    const map: { 
      [chan: string]: { 
        revenue: number; 
        profit: number; 
        cost: number;
        volume: number; 
        orders: number;
        discountTotal: number;
      } 
    } = {};
    let grandRevenue = 0;

    filteredRecords.forEach(r => {
      if (!map[r.channel]) {
        map[r.channel] = { revenue: 0, profit: 0, cost: 0, volume: 0, orders: 0, discountTotal: 0 };
      }
      map[r.channel].revenue += r.revenue;
      map[r.channel].profit += r.profit;
      map[r.channel].cost += r.cost;
      map[r.channel].volume += r.quantity;
      map[r.channel].orders += 1;
      map[r.channel].discountTotal += r.discount;
      grandRevenue += r.revenue;
    });

    return Object.keys(map).map(name => {
      const d = map[name];
      return {
        name,
        revenue: d.revenue,
        profit: d.profit,
        cost: d.cost,
        volume: d.volume,
        orders: d.orders,
        avgDiscount: d.orders > 0 ? (d.discountTotal / d.orders) : 0,
        margin: d.revenue > 0 ? (d.profit / d.revenue) : 0,
        aov: d.orders > 0 ? (d.revenue / d.orders) : 0,
        pctOfGrand: grandRevenue > 0 ? (d.revenue / grandRevenue) : 0
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [filteredRecords]);

  // Compile detailed Category KPIs with fastest-growing / best-selling descriptors
  const categoryKPIs = useMemo(() => {
    const map: { 
      [cat: string]: { 
        revenue: number; 
        profit: number; 
        cost: number;
        volume: number; 
        orders: number;
      } 
    } = {};
    let grandRevenue = 0;

    filteredRecords.forEach(r => {
      if (!map[r.category]) {
        map[r.category] = { revenue: 0, profit: 0, cost: 0, volume: 0, orders: 0 };
      }
      map[r.category].revenue += r.revenue;
      map[r.category].profit += r.profit;
      map[r.category].volume += r.quantity;
      map[r.category].cost += r.cost;
      grandRevenue += r.revenue;
    });

    return Object.keys(map).map(name => {
      const d = map[name];
      return {
        name,
        revenue: d.revenue,
        profit: d.profit,
        cost: d.cost,
        volume: d.volume,
        orders: d.orders,
        margin: d.revenue > 0 ? (d.profit / d.revenue) : 0,
        pctOfGrand: grandRevenue > 0 ? (d.revenue / grandRevenue) : 0
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [filteredRecords]);

  // Compute Best vs Leaking channels
  const channelsAudit = useMemo(() => {
    if (channelsKPIs.length === 0) return null;
    const sortedByMargin = [...channelsKPIs].sort((a, b) => b.margin - a.margin);
    return {
      star: sortedByMargin[0],
      leakage: sortedByMargin[sortedByMargin.length - 1]
    };
  }, [channelsKPIs]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
      
      {/* Tab Select Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-50 dark:border-slate-800">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white text-base font-display flex items-center space-x-2">
            <Radio className="w-5 h-5 text-indigo-500" />
            <span>Interactive Segment Performance (Channel vs Category)</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Analyzing operational channels flow-through, units velocity, and margin points performance.
          </p>
        </div>

        <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/50 dark:border-slate-700">
          <button
            onClick={() => setSegmentTab("channel")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              segmentTab === "channel"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            Sales Channels Analysis
          </button>
          <button
            onClick={() => setSegmentTab("category")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              segmentTab === "category"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            Product Category Ratios
          </button>
        </div>
      </div>

      {segmentTab === "channel" ? (
        <div className="space-y-6">
          
          {/* Channel Grid cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {channelsKPIs.map((ch) => {
              const borderTheme = ch.margin > 0.4 
                ? "border-emerald-100 dark:border-emerald-950/20" 
                : "border-slate-100 dark:border-slate-800";

              return (
                <div 
                  key={ch.name}
                  className={`p-4 bg-slate-50/50 dark:bg-slate-950/30 border ${borderTheme} rounded-xl space-y-3 shadow-xs hover:border-indigo-400 transition-colors group`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase tracking-wider">
                        {ch.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {(ch.pctOfGrand * 100).toFixed(0)}% contribution share
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-900 text-xs">
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400">Total revenue:</span>
                      <strong className="text-slate-950 dark:text-white">{formatCurrency(ch.revenue)}</strong>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400">Total units:</span>
                      <strong className="text-slate-950 dark:text-white">{formatNumber(ch.volume)}</strong>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400">Orders:</span>
                      <strong className="text-slate-950 dark:text-white">{ch.orders}</strong>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400">Avg discount:</span>
                      <strong className="text-rose-500">-{formatPercent(ch.avgDiscount)}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-dashed border-slate-100 dark:border-slate-900">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Net margin:</span>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold font-mono ${
                      ch.margin > 0.4 
                        ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400" 
                        : "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400"
                    }`}>
                      {formatPercent(ch.margin)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Channels Audit alert section */}
          {channelsAudit && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div className="p-4 rounded-xl border border-emerald-100 bg-emerald-50/25 dark:border-emerald-900/10 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-300 flex items-start space-x-3 text-xs">
                <TrendingUp className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Peak Channel Margin Performer: <strong>{channelsAudit.star.name}</strong></p>
                  <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
                    This sector displays an extraordinary net profit coefficient of <strong>{formatPercent(channelsAudit.star.margin)}</strong>. It represents highly efficient conversion of capital. Recommended to priority-route operational funding.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-rose-100 bg-rose-50/25 dark:border-rose-900/10 dark:bg-rose-950/20 text-rose-900 dark:text-rose-300 flex items-start space-x-3 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Lowest Channel Margin Risk: <strong>{channelsAudit.leakage.name}</strong></p>
                  <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
                    Showing a compressed margin profile of <strong>{formatPercent(channelsAudit.leakage.margin)}</strong> with an average order discount leakage of <strong>{formatPercent(channelsAudit.leakage.avgDiscount)}</strong>. Restricting discount scheduler policies is strongly advised.
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Category Grid cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categoryKPIs.map((cat) => (
              <div 
                key={cat.name}
                className="p-4 bg-slate-50/50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800 rounded-xl space-y-3 shadow-xs hover:border-indigo-400 transition-colors group"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-xs text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors uppercase tracking-wider">
                      {cat.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {(cat.pctOfGrand * 100).toFixed(0)}% categorical weight
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-900 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Total revenue:</span>
                    <strong className="text-slate-950 dark:text-white">{formatCurrency(cat.revenue)}</strong>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Cost of Goods (COGS):</span>
                    <strong className="text-slate-950 dark:text-white">{formatCurrency(cat.cost)}</strong>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-400">Units sold balance:</span>
                    <strong className="text-slate-950 dark:text-white">{formatNumber(cat.volume)}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-dashed border-slate-100 dark:border-slate-900">
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Profit margin:</span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400">
                    {formatPercent(cat.margin)}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

    </div>
  );
};
