import React, { useMemo, useState } from "react";
import { MapPin, TrendingUp, Compass, Award } from "lucide-react";
import { SalesRecord } from "../types";
import { formatCurrency, formatCompactCurrency, formatNumber, formatPercent } from "../utils/formatters";

interface Props {
  filteredRecords: SalesRecord[];
  onSelectCountry?: (country: string) => void;
  onSelectState?: (state: string) => void;
}

export const GeographicPerformance: React.FC<Props> = ({ 
  filteredRecords,
  onSelectCountry,
  onSelectState
}) => {
  const [geoTab, setGeoTab] = useState<"country" | "state">("country");

  // Metrics aggregating maps
  const countryMetrics = useMemo(() => {
    const map: { [key: string]: { revenue: number; profit: number; units: number; orders: number } } = {};
    let totalRev = 0;

    filteredRecords.forEach(r => {
      const country = r.country || "United States";
      if (!map[country]) {
        map[country] = { revenue: 0, profit: 0, units: 0, orders: 0 };
      }
      map[country].revenue += r.revenue;
      map[country].profit += r.profit;
      map[country].units += r.quantity;
      map[country].orders += 1;
      totalRev += r.revenue;
    });

    return Object.keys(map).map(name => {
      const data = map[name];
      return {
        name,
        revenue: data.revenue,
        profit: data.profit,
        units: data.units,
        orders: data.orders,
        margin: data.revenue > 0 ? data.profit / data.revenue : 0,
        share: totalRev > 0 ? (data.revenue / totalRev) : 0
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [filteredRecords]);

  const stateMetrics = useMemo(() => {
    const map: { [key: string]: { country: string; revenue: number; profit: number; units: number } } = {};
    let totalRev = 0;

    filteredRecords.forEach(r => {
      const state = r.state || "California";
      const country = r.country || "United States";
      if (!map[state]) {
        map[state] = { country, revenue: 0, profit: 0, units: 0 };
      }
      map[state].revenue += r.revenue;
      map[state].profit += r.profit;
      map[state].units += r.quantity;
      totalRev += r.revenue;
    });

    return Object.keys(map).map(name => {
      const data = map[name];
      return {
        name,
        country: data.country,
        revenue: data.revenue,
        profit: data.profit,
        units: data.units,
        margin: data.revenue > 0 ? data.profit / data.revenue : 0,
        share: totalRev > 0 ? (data.revenue / totalRev) : 0
      };
    }).sort((a, b) => b.revenue - a.revenue).slice(0, 8); // Top 8 states
  }, [filteredRecords]);

  // Coordinates for rendering bubbles on a stylish vector canvas representation of the globe
  const bubbleCoordinates: { [country: string]: { x: number; y: number } } = {
    "United States": { x: 140, y: 130 },
    "Canada": { x: 130, y: 70 },
    "United Kingdom": { x: 330, y: 90 },
    "Germany": { x: 360, y: 100 },
    "France": { x: 345, y: 115 },
    "Australia": { x: 670, y: 280 },
    "Japan": { x: 650, y: 130 },
    "India": { x: 510, y: 170 },
    "Brazil": { x: 240, y: 240 },
    "Mexico": { x: 130, y: 170 }
  };

  // Coordinates for stylized representation of states (US focus representation on click if needed)
  const stateBubbleCoordinates: { [state: string]: { x: number; y: number } } = {
    "California": { x: 80, y: 120 },
    "Texas": { x: 180, y: 180 },
    "New York": { x: 260, y: 100 },
    "Florida": { x: 240, y: 200 },
    "Washington": { x: 80, y: 60 },
    "Illinois": { x: 200, y: 110 },
    "Ontario": { x: 240, y: 70 },
    "Bavaria": { x: 380, y: 110 },
    "London": { x: 320, y: 80 },
    "Tokyo": { x: 650, y: 120 },
    "New South Wales": { x: 670, y: 280 },
    "São Paulo": { x: 240, y: 240 },
    "Nuevo León": { x: 140, y: 170 }
  };

  // Find overall maximum revenue to normalize bubbles radii
  const maxRevenueCountry = useMemo(() => {
    return Math.max(...countryMetrics.map(c => c.revenue), 1000);
  }, [countryMetrics]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm p-6 space-y-6">
      
      {/* 2-Column top header area */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-50 dark:border-slate-800">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white text-base font-display flex items-center space-x-2">
            <Compass className="w-5 h-5 text-indigo-500 animate-spin-slow" />
            <span>Geographic Distribution & Heatmap</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Visualizing market penetration and regional gross capital distribution across operations.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/50 dark:border-slate-700">
          <button
            onClick={() => setGeoTab("country")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              geoTab === "country"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            Countries
          </button>
          <button
            onClick={() => setGeoTab("state")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              geoTab === "state"
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            States / Provinces
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* SVG Interactive Canvas Map Representation */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="border border-slate-100 dark:border-slate-800/80 rounded-2xl bg-slate-50/50 dark:bg-slate-950/60 p-4 relative overflow-hidden group">
            
            {/* Legend marker */}
            <div className="absolute left-4 top-4 bg-white/95 dark:bg-slate-900/90 text-[10px] text-slate-500 dark:text-slate-400 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-1.5 z-10 font-mono">
              <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">CAPITAL WEIGHT</span>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping shrink-0" />
                <span>Market Leader bubble size</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded shadow bg-emerald-500 inline-block shrink-0" />
                <span>Profit margins index &gt; 40%</span>
              </div>
            </div>

            {/* SVG Visual Board */}
            <svg viewBox="0 0 800 370" className="w-full h-auto text-slate-200 dark:text-slate-800 transition-colors">
              
              {/* Simplified stylized outline representation of World Continents */}
              {/* North America */}
              <path d="M 60,60 L 120,40 L 220,50 L 250,90 L 190,140 L 140,210 L 110,210 L 100,160 Z" fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeWidth={1} strokeDasharray="3 3"/>
              {/* South America */}
              <path d="M 170,210 L 230,210 L 270,260 L 250,340 L 200,350 L 180,290 Z" fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeWidth={1} strokeDasharray="3 3" />
              {/* Africa */}
              <path d="M 330,170 L 400,140 L 450,190 L 440,260 L 390,310 Z" fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeWidth={1} strokeDasharray="3 3" />
              {/* Eurasia */}
              <path d="M 300,50 L 480,30 L 680,60 L 720,130 L 660,180 L 520,200 L 400,180 Z" fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeWidth={1} strokeDasharray="3 3" strokeLinecap="round" />
              {/* Australia */}
              <path d="M 640,240 L 710,240 L 730,290 L 650,300 Z" fill="currentColor" fillOpacity={0.06} stroke="currentColor" strokeWidth={1} strokeDasharray="3 3" />

              {/* Render Country or State bubbles */}
              {geoTab === "country" ? (
                countryMetrics.map((data) => {
                  const coords = bubbleCoordinates[data.name] || { x: 400, y: 185 };
                  const baseRadius = 8;
                  const ratio = Math.sqrt(data.revenue / maxRevenueCountry);
                  const bubbleRadius = baseRadius + (ratio * 18);
                  const isTopMargin = data.margin > 0.40;

                  return (
                    <g 
                      key={data.name} 
                      className="cursor-pointer group/node"
                      onClick={() => onSelectCountry?.(data.name)}
                    >
                      <circle 
                        cx={coords.x} 
                        cy={coords.y} 
                        r={bubbleRadius} 
                        fill={isTopMargin ? "#10b981" : "#6366f1"} 
                        fillOpacity={0.35} 
                        className="transition-all hover:fill-indigo-600 hover:fill-opacity-50"
                      />
                      <circle 
                        cx={coords.x} 
                        cy={coords.y} 
                        r={bubbleRadius - 4 > 2 ? bubbleRadius - 4 : 2} 
                        fill={isTopMargin ? "#10b981" : "#6366f1"} 
                        fillOpacity={0.7} 
                      />
                      <circle 
                        cx={coords.x} 
                        cy={coords.y} 
                        r={2} 
                        fill="#ffffff" 
                      />
                      <text 
                        x={coords.x} 
                        y={coords.y - bubbleRadius - 4} 
                        textAnchor="middle" 
                        className="text-[10px] font-bold font-mono fill-slate-700 dark:fill-slate-300 pointer-events-none drop-shadow-sm select-none"
                      >
                        {data.name} ({formatCompactCurrency(data.revenue)})
                      </text>
                    </g>
                  );
                })
              ) : (
                stateMetrics.map((data) => {
                  const coords = stateBubbleCoordinates[data.name] || { x: 300, y: 185 };
                  const baseRadius = 6;
                  const bubbleRadius = baseRadius + (data.share * 22);

                  return (
                    <g 
                      key={data.name} 
                      className="cursor-pointer group/node"
                      onClick={() => onSelectState?.(data.name)}
                    >
                      <circle 
                        cx={coords.x} 
                        cy={coords.y} 
                        r={bubbleRadius} 
                        fill="#ec4899" 
                        fillOpacity={0.35} 
                      />
                      <circle 
                        cx={coords.x} 
                        cy={coords.y} 
                        r={bubbleRadius - 3 > 2 ? bubbleRadius - 3 : 2} 
                        fill="#ec4899" 
                        fillOpacity={0.7} 
                      />
                      <text 
                        x={coords.x} 
                        y={coords.y - bubbleRadius - 4} 
                        textAnchor="middle" 
                        className="text-[9px] font-bold font-mono fill-slate-700 dark:fill-slate-300 pointer-events-none"
                      >
                        {data.name}
                      </text>
                    </g>
                  );
                })
              )}

            </svg>
          </div>
        </div>

        {/* Dynamic Country/State scoreboard list */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
              <Award className="w-3.5 h-3.5 text-amber-500" />
              <span>{geoTab === "country" ? "Country Performance" : "State Metrics"} Leaderboard</span>
            </span>
            <span className="text-[10px] text-slate-400 uppercase font-mono">Sorted by Total Sales</span>
          </div>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {geoTab === "country" ? (
              countryMetrics.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No country record found</p>
              ) : (
                countryMetrics.map((c, idx) => (
                  <div 
                    key={c.name}
                    className="p-3.5 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/10 border border-slate-100 dark:border-slate-800/80 rounded-xl transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 rounded-full bg-slate-200/80 dark:bg-slate-800 text-xs font-bold font-mono text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {c.name}
                        </h5>
                        <p className="text-[10px] text-slate-400">
                          {c.orders} orders • {(c.share * 100).toFixed(0)}% contribution share
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <strong className="text-xs font-bold text-slate-900 dark:text-white font-mono block">
                        {formatCurrency(c.revenue)}
                      </strong>
                      <span className="inline-block text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                        {formatPercent(c.margin)} Margin
                      </span>
                    </div>
                  </div>
                ))
              )
            ) : (
              stateMetrics.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No state record found</p>
              ) : (
                stateMetrics.map((st, idx) => (
                  <div 
                    key={st.name}
                    className="p-3.5 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-pink-50/20 dark:hover:bg-pink-950/10 border border-slate-100 dark:border-slate-800/80 rounded-xl transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 rounded-full bg-slate-200/80 dark:bg-slate-800 text-xs font-bold font-mono text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                          {st.name}
                        </h5>
                        <p className="text-[10px] text-slate-400">
                          {st.country} • {(st.share * 100).toFixed(1)}% revenue weight
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <strong className="text-xs font-bold text-slate-900 dark:text-white font-mono block">
                        {formatCurrency(st.revenue)}
                      </strong>
                      <span className="inline-block text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
                        {formatPercent(st.margin)} Net Margin
                      </span>
                    </div>
                  </div>
                ))
              )
            )}
          </div>

          <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/60 rounded-xl flex items-start space-x-2.5 text-[11px] text-indigo-950 dark:text-indigo-300">
            <TrendingUp className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Geographic Insight:</strong> Growth vectors are expanding fastest in territories showing gross profit indices above 35%. Align discount caps with channel regions to avoid profit dilution.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
};
