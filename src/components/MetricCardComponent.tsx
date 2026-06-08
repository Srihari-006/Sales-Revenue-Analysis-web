import React from "react";
import * as Icons from "lucide-react";
import { MetricCard } from "../types";

interface Props {
  card: MetricCard;
}

export const MetricCardComponent: React.FC<Props> = ({ card }) => {
  // Dynamically resolve icon from lucide-react safely
  const IconComponent = (Icons as any)[card.iconName] || Icons.LineChart;

  return (
    <div 
      id={`kpi-card-${card.id}`}
      className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group hover:-translate-y-0.5"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{card.title}</p>
          <h3 className="text-3xl font-bold text-slate-900 tracking-tight font-display">
            {card.value}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${card.colorClass} transition-colors duration-300`}>
          <IconComponent className="w-6 h-6" />
        </div>
      </div>

      {card.change && (
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            {card.changeType === "increase" ? (
              <span className="flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                <Icons.TrendingUp className="w-3.5 h-3.5 mr-1" />
                {card.change}
              </span>
            ) : card.changeType === "decrease" ? (
              <span className="flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700">
                <Icons.TrendingDown className="w-3.5 h-3.5 mr-1" />
                {card.change}
              </span>
            ) : (
              <span className="flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-50 text-slate-600">
                {card.change}
              </span>
            )}
            <span className="text-xs text-slate-400">vs target</span>
          </div>
          
          <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                card.changeType === "increase" ? "bg-emerald-500" : card.changeType === "decrease" ? "bg-rose-500" : "bg-slate-400"
              }`}
              style={{ width: card.changeType === "increase" ? "82%" : "45%" }}
            />
          </div>
        </div>
      )}

      {/* Decorative accent background on hover */}
      <div className="absolute right-0 bottom-0 w-24 h-24 bg-gradient-to-br from-slate-50 to-slate-100/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-0 pointer-events-none" />
    </div>
  );
};
