"use client";
import {
  BarChart,
  Bar,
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

function formatPace(minPerMile: number | null): string {
  if (minPerMile === null) return "--";
  const mins = Math.floor(minPerMile);
  const secs = Math.round((minPerMile - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function zoneLabel(idx: number, boundaries: ZoneBoundary[] | null): string {
  if (boundaries && boundaries[idx]) {
    const z = boundaries[idx];
    return `${ZONE_NAMES[idx]} (${z.min}-${z.max} bpm)`;
  }
  return ZONE_NAMES[idx];
}

export default function PaceByZoneChart({ data, zoneBoundaries }: Props) {
  const chartData = data.map((w) => ({
    week: w.weekLabel,
    z1: w.avgPaceByZone[0],
    z2: w.avgPaceByZone[1],
    z3: w.avgPaceByZone[2],
    z4: w.avgPaceByZone[3],
    z5: w.avgPaceByZone[4],
  }));

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Pace by Heart Rate Zone</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} angle={-30} textAnchor="end" height={60} />
          <YAxis
            tick={{ fontSize: 12 }}
            reversed
            label={{ value: "min/mi", angle: -90, position: "insideLeft" }}
            domain={["auto", "auto"]}
          />
          <Tooltip
            contentStyle={{ borderRadius: "8px", fontSize: "13px" }}
            formatter={(value, name) => {
              const zoneIdx = parseInt(String(name).replace("z", "")) - 1;
              return [formatPace(value as number | null), zoneLabel(zoneIdx, zoneBoundaries)];
            }}
          />
          <Legend
            formatter={(value: string) => {
              const idx = parseInt(value.replace("z", "")) - 1;
              return zoneLabel(idx, zoneBoundaries);
            }}
          />
          {[1, 2, 3, 4, 5].map((z) => (
            <Bar key={z} dataKey={`z${z}`} fill={ZONE_COLORS[z - 1]} radius={[2, 2, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
