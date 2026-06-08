import React, { useState, useEffect } from "react";
import { Sparkles, BrainCircuit, Play, ArrowRight, Loader2, Calendar, TrendingUp, HelpCircle, AlertCircle, RefreshCw } from "lucide-react";

interface Props {
  metricsSummary: any;
  compact?: boolean;
}

export const AiConsultant: React.FC<Props> = ({ metricsSummary, compact = false }) => {
  const [customQuestion, setCustomQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sampleQuestions = [
    { 
      text: "SWOT Analysis on Financials", 
      query: "Can you perform a comprehensive corporate SWOT Analysis based on the current Sales, Profit Margins, Region performance, and Top Products in this dashboard? Highlight our leading strength, major weakness, key expansion opportunity, and competitive threat." 
    },
    { 
      text: "Identify Margin Anomalies", 
      query: "Review the average order value, sales categories, and particularly our discount percentages. Are we leaking revenue anywhere with over-aggressive discounts? Which categories or products display critical margin anomalies?" 
    },
    { 
      text: "Boost Profit Recommendations", 
      query: "Based on our COGS and top products, write 3 specific cost reduction or pricing policies to expand margin percentages next quarter." 
    }
  ];

  // Auto-run first question on mount for the compact sidebar to show immediate value
  useEffect(() => {
    if (compact && !result && !loading && !error) {
      handleAskAI(sampleQuestions[0].query);
    }
  }, [compact]);

  const handleAskAI = async (questionText: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          metricsSummary,
          customQuestion: questionText
        })
      });

      const data = await response.json();
      if (data.success) {
        setResult(data.summary);
      } else {
        setError(data.error || "Failed to generate business insights from the reporting server.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Unable to connect to the server's analysis proxy.");
    } finally {
      setLoading(false);
    }
  };

  const renderFormattedText = (rawText: string) => {
    const lines = rawText.split("\n");
    return lines.map((line, idx) => {
      const trimmed = line.trim();

      if (trimmed.startsWith("###")) {
        return (
          <h5 key={idx} className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-4 mb-1.5 font-display flex items-center space-x-1">
            <span className="w-1 h-2.5 bg-indigo-500 rounded-sm inline-block" />
            <span>{trimmed.replace(/^###\s*/, "")}</span>
          </h5>
        );
      }
      if (trimmed.startsWith("##")) {
        return (
          <h4 key={idx} className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-5 mb-2 font-display border-b border-slate-100 dark:border-slate-800 pb-1 flex items-center space-x-1.5">
            <span className="w-1.5 h-3 bg-emerald-500 rounded-sm inline-block" />
            <span>{trimmed.replace(/^##\s*/, "")}</span>
          </h4>
        );
      }
      if (trimmed.startsWith("#")) {
        return (
          <h3 key={idx} className="text-sm font-bold text-slate-950 dark:text-slate-50 mt-6 mb-2.5 font-display flex items-center space-x-1.5">
            <Sparkles className="w-4 h-4 text-emerald-500" />
            <span>{trimmed.replace(/^#\s*/, "")}</span>
          </h3>
        );
      }

      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const textOnly = trimmed.replace(/^[-*]\s*/, "");
        return (
          <div key={idx} className="flex items-start space-x-1.5 my-1.5 pl-2">
            <span className="text-emerald-500 font-bold text-xs mt-0.5">•</span>
            <span className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">{renderInlineBold(textOnly)}</span>
          </div>
        );
      }

      const numberedMatch = trimmed.match(/^(\d+)\.\s(.*)/);
      if (numberedMatch) {
        return (
          <div key={idx} className="flex items-start space-x-1.5 my-1.5 pl-2">
            <span className="flex items-center justify-center w-4.5 h-4.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold mt-0.5 shrink-0">
              {numberedMatch[1]}
            </span>
            <span className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">{renderInlineBold(numberedMatch[2])}</span>
          </div>
        );
      }

      if (trimmed === "") {
        return <div key={idx} className="h-1.5" />;
      }

      return (
        <p key={idx} className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed my-1.5">
          {renderInlineBold(trimmed)}
        </p>
      );
    });
  };

  const renderInlineBold = (text: string) => {
    const parts = text.split(/\*\*([\s\S]*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-semibold text-slate-950 dark:text-white bg-slate-50 dark:bg-slate-850 px-1 rounded">{part}</strong>;
      }
      return part;
    });
  };

  if (compact) {
    return (
      <div id="ai-analyst-sidebar" className="border border-slate-200/70 bg-white rounded-xl shadow-xs p-5 flex flex-col h-[400px]">
        {/* Compact Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-slate-800" />
            <span className="text-xs font-semibold text-slate-800 uppercase tracking-tight font-display">
              Live Executive Analyst
            </span>
          </div>
          <div className="flex items-center space-x-1.5 text-[9px] font-mono text-slate-400">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span>Reporting Module Online</span>
          </div>
        </div>

        {/* Dynamic Response Screen */}
        <div className="flex-1 overflow-y-auto py-3.5 pr-1 space-y-3 scrollbar-thin">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-3">
              <RefreshCw className="w-5 h-5 text-slate-500 animate-spin" />
              <p className="text-[11px] text-slate-500 font-mono">Analyzing active matrix...</p>
            </div>
          ) : error ? (
            <div className="p-3 bg-rose-50 rounded border border-rose-100 text-rose-800 text-[11px] space-y-1">
              <p className="font-semibold">System Analyst Error</p>
              <p className="text-slate-600">{error}</p>
              <button 
                onClick={() => handleAskAI(customQuestion || sampleQuestions[0].query)}
                className="text-xs font-bold text-rose-900 underline mt-1 block"
              >
                Retry
              </button>
            </div>
          ) : result ? (
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {renderFormattedText(result)}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              Waiting for analysis trigger...
            </div>
          )}
        </div>

        {/* Suggestion tags picker */}
        <div className="flex flex-wrap gap-1 border-t border-slate-100 pt-3 mb-2.5">
          {sampleQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => {
                setCustomQuestion(q.query);
                handleAskAI(q.query);
              }}
              className="text-[9px] px-2 py-0.5 rounded bg-slate-50 hover:bg-slate-100 hover:text-slate-900 text-slate-500 transition-colors tracking-tight font-mono truncate max-w-full text-left"
              title={q.text}
            >
              ➔ {q.text}
            </button>
          ))}
        </div>

        {/* Sleek Input at Bottom */}
        <div className="flex gap-1.5 mt-auto">
          <input
            type="text"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
            disabled={loading}
            placeholder="Ask CFO Analytica..."
            className="flex-1 text-[11px] px-3 py-1.5 border border-slate-200 rounded focus:border-slate-950 outline-none placeholder:text-slate-400 font-sans"
            onKeyDown={(e) => {
              if (e.key === "Enter" && customQuestion.trim().length > 0) {
                handleAskAI(customQuestion);
              }
            }}
          />
          <button
            onClick={() => handleAskAI(customQuestion)}
            disabled={loading || customQuestion.trim().length === 0}
            className="bg-slate-950 hover:bg-slate-800 text-white rounded px-3 py-1.5 font-semibold text-[11px] transition-all cursor-pointer disabled:opacity-40"
          >
            Ask
          </button>
        </div>
      </div>
    );
  }

  // Full Tab View format
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
      <div className="bg-slate-950 p-6 text-white relative">
        <div className="flex items-center justify-between z-10 relative">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="bg-slate-800 text-slate-300 text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full">
                Reporting Core
              </span>
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            </div>
            <h4 className="text-lg font-bold font-display flex items-center space-x-2">
              <BrainCircuit className="w-5 h-5 text-slate-400" />
              <span>Executive Financial Analyst</span>
            </h4>
            <p className="text-xs text-slate-400">
              Provide dynamic market insights, SWOT indicators and strategic decisions based on live ledger metrics.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col space-y-6">
        <div className="space-y-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-1">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Consultant Playbooks</span>
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                disabled={loading}
                onClick={() => {
                  setCustomQuestion(q.query);
                  handleAskAI(q.query);
                }}
                className="text-left text-xs p-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all cursor-pointer flex flex-col justify-between group h-28"
              >
                <p className="font-semibold leading-relaxed">{q.text}</p>
                <span className="text-[10px] font-bold text-slate-800 flex items-center group-hover:translate-x-1 transition-transform mt-2">
                  <span>Deploy Analysis</span>
                  <ArrowRight className="w-3 h-3 ml-1" />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
            Custom Portfolio Query
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              disabled={loading}
              placeholder="Ask CFO Analytica (e.g. 'Review margin performance of our product items' or 'Forecast sales regional distribution')..."
              className="flex-1 text-xs px-4 py-2 border border-slate-200 rounded outline-none focus:border-slate-950 transition-colors bg-slate-50/50"
              onKeyDown={(e) => {
                if (e.key === "Enter" && customQuestion.trim().length > 0) {
                  handleAskAI(customQuestion);
                }
              }}
            />
            <button
              onClick={() => handleAskAI(customQuestion)}
              disabled={loading || customQuestion.trim().length === 0}
              className="bg-slate-950 hover:bg-slate-800 text-white rounded px-4 py-2 font-semibold text-xs transition-all flex items-center space-x-1.5 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>Analyze</span>
            </button>
          </div>
        </div>

        <div className="flex-1 border border-slate-200/80 rounded-lg bg-slate-50/35 p-6 min-h-[300px] flex flex-col justify-between relative">
          {loading ? (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex flex-col items-center justify-center space-y-3 rounded-lg z-20">
              <BrainCircuit className="w-8 h-8 text-slate-800 animate-pulse" />
              <div className="text-center">
                <p className="text-xs font-bold text-slate-800">Processing Business Model Context...</p>
                <p className="text-[10px] text-slate-400 font-mono">deploying deep insight algorithms</p>
              </div>
            </div>
          ) : null}

          {error && (
            <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded flex items-start space-x-3 text-xs my-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Operational Error</p>
                <p className="mt-1 text-slate-600">{error}</p>
              </div>
            </div>
          )}

          {result ? (
            <div className="text-slate-700 dark:text-slate-300 pr-2 overflow-y-auto max-h-[500px]">
              {renderFormattedText(result)}
            </div>
          ) : !error && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
              <div className="p-3 rounded-full bg-slate-100 text-slate-600">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700">Analytical Suite Standby</p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Choose a playbook shortcut or prompt custom scenarios above.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
