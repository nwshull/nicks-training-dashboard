"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { WeeklySummary } from "@/lib/types";

interface Props {
  data: WeeklySummary[];
}

function formatPace(minPerMile: number): string {
  const mins = Math.floor(minPerMile);
  const secs = Math.round((minPerMile - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function AvgPaceChart({ data }: Props) {
  const chartData = data.map((w) => ({
    week: w.weekLabel,
    pace: w.avgPace,
    runs: w.runCount,
  }));

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Average Pace</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} angle={-30} textAnchor="end" height={60} />
          <YAxis
            tick={{ fontSize: 12 }}
            reversed
            domain={["auto", "auto"]}
            tickFormatter={(v) => formatPace(v)}
            label={{ value: "min/mi", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
            formatter={(value) => [formatPace(Number(value)) + " /mi", "Avg Pace"]}
          />
          <Line
            type="monotone"
            dataKey="pace"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#8b5cf6" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
