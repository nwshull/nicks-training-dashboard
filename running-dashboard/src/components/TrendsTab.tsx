"use client";
import { useMemo } from "react";
import { WeeklySummary } from "@/lib/types";
import { computeTrends } from "@/lib/trends";
import TrendChart from "./TrendChart";
import AIInsights from "./AIInsights";

interface Props {
  weeklyData: WeeklySummary[];
}

function formatPace(minPerMile: number): string {
  if (!minPerMile || minPerMile <= 0) return "—";
  const mins = Math.floor(minPerMile);
  const secs = Math.round((minPerMile - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function TrendsTab({ weeklyData }: Props) {
  const trends = useMemo(() => computeTrends(weeklyData), [weeklyData]);

  return (
    <div className="space-y-6">
      {/* AI Insights at the top */}
      <AIInsights weeklyData={weeklyData} />

      {/* Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          title="Mileage Trend"
          data={trends.mileage}
          color="#3b82f6"
          yLabel="Miles"
          formatter={(v) => v.toFixed(1)}
          unit=" mi"
        />
        <TrendChart
          title="Pace Trend"
          data={trends.pace}
          color="#8b5cf6"
          yLabel="min/mi"
          reversed
          formatter={formatPace}
          unit=" /mi"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          title="Relative Effort Trend"
          data={trends.effort}
          color="#f59e0b"
          yLabel="Effort"
          formatter={(v) => Math.round(v).toString()}
        />
        <TrendChart
          title="Run Frequency"
          data={trends.runFrequency}
          color="#10b981"
          yLabel="Runs/week"
          formatter={(v) => v.toFixed(1)}
          unit=" runs"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          title="Zone 2 (Aerobic) %"
          data={trends.z2Percent}
          color="#3b82f6"
          yLabel="%"
          formatter={(v) => Math.round(v).toString()}
          unit="%"
        />
        <TrendChart
          title="Zone 4 (Threshold) %"
          data={trends.z4Percent}
          color="#f59e0b"
          yLabel="%"
          formatter={(v) => Math.round(v).toString()}
          unit="%"
        />
      </div>
    </div>
  );
}
