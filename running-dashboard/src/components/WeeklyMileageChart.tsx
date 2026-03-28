"use client";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { WeeklySummary } from "@/lib/types";

interface Props {
  data: WeeklySummary[];
}

export default function WeeklyMileageChart({ data }: Props) {
  const chartData = data.map((w) => ({
    week: w.weekLabel,
    miles: w.totalDistance,
    effort: w.relativeEffort,
    runs: w.runCount,
  }));

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Mileage</h3>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} angle={-30} textAnchor="end" height={60} />
          <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: "Miles", angle: -90, position: "insideLeft" }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: "Effort", angle: 90, position: "insideRight" }} />
          <Tooltip
            contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
            formatter={(value, name) => {
              const v = Number(value);
              if (name === "miles") return [`${v.toFixed(1)} mi`, "Mileage"];
              if (name === "effort") return [Math.round(v), "Relative Effort"];
              return [v, String(name)];
            }}
          />
          <Legend />
          <Bar yAxisId="left" dataKey="miles" fill="#3b82f6" radius={[4, 4, 0, 0]} name="miles" />
          <Line yAxisId="right" dataKey="effort" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="effort" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
