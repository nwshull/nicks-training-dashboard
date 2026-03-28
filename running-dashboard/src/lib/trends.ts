import { WeeklySummary } from "./types";

export interface TrendPoint {
  weekLabel: string;
  weekStart: string;
  value: number | null;
  rollingAvg: number | null;
  trend: number | null; // linear regression trend value
}

export interface TrendSeries {
  mileage: TrendPoint[];
  pace: TrendPoint[];
  effort: TrendPoint[];
  z2Percent: TrendPoint[];
  z4Percent: TrendPoint[];
  runFrequency: TrendPoint[];
}

function rollingAverage(values: (number | null)[], window: number): (number | null)[] {
  return values.map((_, i) => {
    const start = Math.max(0, i - window + 1);
    const slice = values.slice(start, i + 1).filter((v): v is number => v !== null);
    if (slice.length === 0) return null;
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

function linearRegression(values: (number | null)[]): (number | null)[] {
  const valid: { x: number; y: number }[] = [];
  values.forEach((v, i) => {
    if (v !== null) valid.push({ x: i, y: v });
  });

  if (valid.length < 2) return values.map(() => null);

  const n = valid.length;
  const sumX = valid.reduce((s, p) => s + p.x, 0);
  const sumY = valid.reduce((s, p) => s + p.y, 0);
  const sumXY = valid.reduce((s, p) => s + p.x * p.y, 0);
  const sumXX = valid.reduce((s, p) => s + p.x * p.x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return values.map((_, i) => Math.round((slope * i + intercept) * 100) / 100);
}

export function computeTrends(data: WeeklySummary[]): TrendSeries {
  const window = Math.min(4, Math.max(2, Math.floor(data.length / 3)));

  const mileageVals = data.map((w) => w.totalDistance);
  const paceVals = data.map((w) => (w.avgPace > 0 ? w.avgPace : null));
  const effortVals = data.map((w) => w.relativeEffort || null);
  const z2Vals = data.map((w) => w.zoneDistribution[1]);
  const z4Vals = data.map((w) => w.zoneDistribution[3]);
  const freqVals = data.map((w) => w.runCount);

  const buildSeries = (
    raw: (number | null)[],
  ): TrendPoint[] => {
    const rolling = rollingAverage(raw, window);
    const trend = linearRegression(raw);
    return data.map((w, i) => ({
      weekLabel: w.weekLabel,
      weekStart: w.weekStart,
      value: raw[i],
      rollingAvg: rolling[i] !== null ? Math.round(rolling[i]! * 100) / 100 : null,
      trend: trend[i],
    }));
  };

  return {
    mileage: buildSeries(mileageVals),
    pace: buildSeries(paceVals),
    effort: buildSeries(effortVals),
    z2Percent: buildSeries(z2Vals),
    z4Percent: buildSeries(z4Vals),
    runFrequency: buildSeries(freqVals),
  };
}
