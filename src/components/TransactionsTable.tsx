import React, { useState, useMemo } from "react";
import { ArrowUpDown, FileDown, Eye, AlertCircle, ShoppingBag, BarChart3 } from "lucide-react";
import { SalesRecord } from "../types";
import { formatCurrency, formatNumber, formatPercent } from "../utils/formatters";
import { convertSalesToCSV } from "../utils/csvParser";

interface Props {
  records: SalesRecord[];
}

type SortKey = "date" | "product" | "category" | "region" | "quantity" | "revenue" | "profit";
type SortOrder = "asc" | "desc";

export const TransactionsTable: React.FC<Props> = ({ records }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  // Reset page when records change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [records]);

  // Handle Sort
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(prev => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  // Sorted list
  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => {
      let valA = a[sortKey];
      let valB = b[sortKey];

      if (typeof valA === "string") {
        valA = valA.toLowerCase();
        valB = (valB as string).toLowerCase();
        return sortOrder === "asc" 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === "asc" 
          ? (valA as number) - (valB as number) 
          : (valB as number) - (valA as number);
      }
    });
  }, [records, sortKey, sortOrder]);

  // Paginated list
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRecords.slice(start, start + pageSize);
  }, [sortedRecords, currentPage, pageSize]);

  const totalPages = Math.ceil(records.length / pageSize) || 1;

  // Export current table to CSV file
  const handleExportCSV = () => {
    const csvContent = convertSalesToCSV(sortedRecords);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Sales_Export_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header Panel */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-50/50">
        <div>
          <h4 className="font-bold text-slate-800 text-lg font-display flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-indigo-600 animate-pulse" />
            <span>Operational General Ledger</span>
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Displaying <strong className="text-slate-700">{records.length}</strong> matching transaction lines. Sorted by {sortKey} ({sortOrder}).
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          {/* Page size adjustment */}
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(parseInt(e.target.value, 10));
              setCurrentPage(1);
            }}
            className="text-xs border border-slate-200 outline-none rounded-xl px-3 py-1.5 bg-white text-slate-600 font-medium cursor-pointer hover:border-slate-300"
          >
            <option value={10}>10 rows/page</option>
            <option value={25}>25 rows/page</option>
            <option value={50}>50 rows/page</option>
            <option value={100}>100 rows/page</option>
          </select>

          {/* Action Button: Export */}
          <button
            onClick={handleExportCSV}
            className="text-xs flex items-center justify-center space-x-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-sm transition-all shadow-indigo-100 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export CSV ({records.length})</span>
          </button>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
          <div className="p-4 rounded-full bg-slate-50">
            <AlertCircle className="w-8 h-8 text-slate-400" />
          </div>
          <span className="text-sm font-medium text-slate-500">No transactions fall within the current filter scope.</span>
          <p className="text-xs text-slate-400">Try widening your slicer values or resetting the date limits.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/20 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th 
                  className="pl-6 py-3 cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("date")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Date</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("product")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Product Item</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("category")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Category</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("region")}
                >
                  <div className="flex items-center space-x-1">
                    <span>Region</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("quantity")}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Qty</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("revenue")}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Revenue</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-50 select-none"
                  onClick={() => handleSort("profit")}
                >
                  <div className="flex items-center justify-end space-x-1">
                    <span>Net Profit</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </th>
                <th className="pr-6 py-3 text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {paginatedRecords.map((rec) => {
                const margin = rec.revenue > 0 ? rec.profit / rec.revenue : 0;
                const marginColor = margin > 0.5 ? "text-emerald-600 bg-emerald-50" : margin > 0.25 ? "text-indigo-600 bg-indigo-50" : "text-rose-600 bg-rose-50";

                return (
                  <tr key={rec.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="pl-6 py-3.5 font-medium text-slate-500 font-mono text-xs">
                      {rec.date}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      <div className="flex items-center space-x-2">
                        <ShoppingBag className="w-4 h-4 text-slate-400 group-hover:text-amber-500 transition-colors" />
                        <span className="truncate max-w-[200px]" title={rec.product}>{rec.product}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {rec.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 text-xs font-medium">
                      {rec.region}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900 font-mono">
                      {formatNumber(rec.quantity)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900 font-mono">
                      {formatCurrency(rec.revenue)}
                      {rec.discount > 0 && (
                        <div className="text-[10px] text-rose-500 font-normal">
                          -{formatPercent(rec.discount)} disc
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-emerald-600 font-mono">
                      {formatCurrency(rec.profit)}
                    </td>
                    <td className="pr-6 py-3.5 text-right">
                      <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md ${marginColor}`}>
                        {formatPercent(margin)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Controls */}
      {records.length > 0 && (
        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/20">
          <span className="text-xs text-slate-500">
            Page <strong className="text-slate-800">{currentPage}</strong> of <strong className="text-slate-800">{totalPages}</strong> ({records.length} records total)
          </span>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Prev
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
              // Sliding pagination logic for larger sets
              let pageNum = index + 1;
              if (currentPage > 3 && totalPages > 5) {
                if (currentPage + 2 <= totalPages) {
                  pageNum = currentPage - 3 + pageNum;
                } else {
                  pageNum = totalPages - 5 + pageNum;
                }
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                    currentPage === pageNum
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
