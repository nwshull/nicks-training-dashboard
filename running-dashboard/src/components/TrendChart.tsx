"use client";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";
import { TrendPoint } from "@/lib/trends";

interface Props {
  title: string;
  data: TrendPoint[];
  color: string;
  yLabel: string;
  reversed?: boolean;
  formatter?: (v: number) => string;
  unit?: string;
}

function defaultFormat(v: number): string {
  return v.toFixed(1);
}

export default function TrendChart({
  title,
  data,
  color,
  yLabel,
  reversed = false,
  formatter = defaultFormat,
  unit = "",
}: Props) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-1">{title}</h3>
      <p className="text-xs text-gray-400 mb-4">Rolling average + linear trend</p>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="weekLabel"
            tick={{ fontSize: 11 }}
            angle={-30}
            textAnchor="end"
            height={60}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            reversed={reversed}
            domain={["auto", "auto"]}
            tickFormatter={(v) => formatter(v)}
            label={{ value: yLabel, angle: -90, position: "insideLeft", style: { fontSize: 12 } }}
          />
          <Tooltip
            contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
            formatter={(value, name) => {
              const v = Number(value);
              if (value === null || value === undefined || isNaN(v)) return ["—", String(name)];
              const label =
                name === "value" ? "Actual" : name === "rollingAvg" ? "Rolling Avg" : "Trend";
              return [`${formatter(v)}${unit}`, label];
            }}
          />
          <Legend
            formatter={(value) =>
              value === "value" ? "Actual" : value === "rollingAvg" ? "Rolling Avg" : "Trend"
            }
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={{ r: 3, fill: color }}
            opacity={0.4}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="rollingAvg"
            stroke={color}
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="trend"
            stroke="#9ca3af"
            strokeWidth={1.5}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
