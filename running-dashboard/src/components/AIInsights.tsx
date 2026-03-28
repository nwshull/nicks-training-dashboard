"use client";
import { useState } from "react";
import { WeeklySummary } from "@/lib/types";

interface Analysis {
  summary: string;
  weeklyInsight: string;
  trends: string[];
  recommendations: {
    type: string;
    priority: string;
    title: string;
    detail: string;
  }[];
  runTypeBreakdown: {
    current: string;
    ideal: string;
    adjustment: string;
  };
  zoneAnalysis: {
    observation: string;
    suggestion: string;
  };
  riskFlags: string[];
}

interface Props {
  weeklyData: WeeklySummary[];
}

const TYPE_ICONS: Record<string, string> = {
  long_run: "🏃‍♂️",
  easy_run: "🚶",
  tempo: "⚡",
  threshold: "🔥",
  recovery: "💤",
  mileage: "📈",
  general: "💡",
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "border-red-300 bg-red-50",
  medium: "border-amber-300 bg-amber-50",
  low: "border-blue-300 bg-blue-50",
};

const PRIORITY_BADGES: Record<string, string> = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-blue-100 text-blue-700",
};

export default function AIInsights({ weeklyData }: Props) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weeklyData }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data.analysis);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  if (!analysis) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center">
        <div className="mb-4">
          <span className="text-4xl">🤖</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">AI Training Analysis</h3>
        <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
          Get personalized insights, run type recommendations, and trend analysis powered by Claude.
        </p>
        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>
        )}
        <button
          onClick={analyze}
          disabled={loading || weeklyData.length < 2}
          className="px-6 py-3 bg-gray-900 text-white rounded-full font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" opacity={0.25} />
                <path fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
              </svg>
              Analyzing...
            </span>
          ) : (
            "Analyze My Training"
          )}
        </button>
        {weeklyData.length < 2 && (
          <p className="text-xs text-gray-400 mt-2">Need at least 2 weeks of data</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">🤖 AI Training Analysis</h3>
          <button
            onClick={analyze}
            disabled={loading}
            className="text-sm px-4 py-1.5 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 mb-4">
          <p className="text-gray-800 font-medium">{analysis.summary}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-sm text-gray-500 font-medium mb-1">This Week</p>
          <p className="text-gray-700">{analysis.weeklyInsight}</p>
        </div>
      </div>

      {/* Trends */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h4 className="font-semibold text-gray-800 mb-3">📊 Key Trends</h4>
        <ul className="space-y-2">
          {analysis.trends.map((t, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-blue-500 mt-0.5">→</span>
              {t}
            </li>
          ))}
        </ul>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h4 className="font-semibold text-gray-800 mb-4">🎯 Recommendations</h4>
        <div className="space-y-3">
          {analysis.recommendations.map((rec, i) => (
            <div
              key={i}
              className={`border-l-4 rounded-r-lg p-4 ${PRIORITY_COLORS[rec.priority] || "border-gray-300 bg-gray-50"}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span>{TYPE_ICONS[rec.type] || "💡"}</span>
                <span className="font-medium text-gray-800">{rec.title}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_BADGES[rec.priority] || "bg-gray-100 text-gray-600"}`}
                >
                  {rec.priority}
                </span>
              </div>
              <p className="text-sm text-gray-600 ml-7">{rec.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Run Type + Zone Analysis side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h4 className="font-semibold text-gray-800 mb-3">🏃 Run Type Mix</h4>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-gray-500 font-medium">Current</p>
              <p className="text-gray-700">{analysis.runTypeBreakdown.current}</p>
            </div>
            <div>
              <p className="text-gray-500 font-medium">Ideal</p>
              <p className="text-gray-700">{analysis.runTypeBreakdown.ideal}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <p className="text-green-800 font-medium">Adjustment</p>
              <p className="text-green-700">{analysis.runTypeBreakdown.adjustment}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h4 className="font-semibold text-gray-800 mb-3">❤️ Zone Analysis</h4>
          <div className="space-y-3 text-sm">
            <div>
              <p className="text-gray-500 font-medium">Observation</p>
              <p className="text-gray-700">{analysis.zoneAnalysis.observation}</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-3">
              <p className="text-blue-800 font-medium">Suggestion</p>
              <p className="text-blue-700">{analysis.zoneAnalysis.suggestion}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Flags */}
      {analysis.riskFlags && analysis.riskFlags.length > 0 && analysis.riskFlags[0] !== "" && (
        <div className="bg-red-50 rounded-xl p-6 border border-red-200">
          <h4 className="font-semibold text-red-800 mb-3">⚠️ Watch Out</h4>
          <ul className="space-y-1">
            {analysis.riskFlags.map((flag, i) => (
              <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                <span className="mt-0.5">•</span>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
