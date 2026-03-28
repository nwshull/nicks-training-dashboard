"use client";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { WeeklySummary, ZoneBoundary, ZONE_COLORS, ZONE_NAMES } from "@/lib/types";

interface Props {
  data: WeeklySummary[];
  zoneBoundaries: ZoneBoundary[] | null;
}

function zoneLabel(idx: number, boundaries: ZoneBoundary[] | null): string {
  if (boundaries && boundaries[idx]) {
    const z = boundaries[idx];
    return `${ZONE_NAMES[idx]} (${z.min}-${z.max} bpm)`;
  }
  return ZONE_NAMES[idx];
}

export default function HeartRateZoneChart({ data, zoneBoundaries }: Props) {
  const chartData = data.map((w) => ({
    week: w.weekLabel,
    z1: w.zoneDistribution[0],
    z2: w.zoneDistribution[1],
    z3: w.zoneDistribution[2],
    z4: w.zoneDistribution[3],
    z5: w.zoneDistribution[4],
  }));

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Heart Rate Zone Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} angle={-30} textAnchor="end" height={60} />
          <YAxis tick={{ fontSize: 12 }} label={{ value: "%", angle: -90, position: "insideLeft" }} />
          <Tooltip
            contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
            formatter={(value, name) => {
              const idx = parseInt(String(name).replace("z", "")) - 1;
              return [`${value}%`, zoneLabel(idx, zoneBoundaries)];
            }}
          />
          <Legend
            formatter={(value: string) => {
              const idx = parseInt(value.replace("z", "")) - 1;
              return zoneLabel(idx, zoneBoundaries);
            }}
          />
          {[1, 2, 3, 4, 5].map((z) => (
            <Area
              key={z}
              type="monotone"
              dataKey={`z${z}`}
              stackId="1"
              fill={ZONE_COLORS[z - 1]}
              stroke={ZONE_COLORS[z - 1]}
              fillOpacity={0.8}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
