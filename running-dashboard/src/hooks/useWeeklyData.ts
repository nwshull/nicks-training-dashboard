"use client";
import { useMemo } from "react";
import { StravaActivity, ActivityZoneBreakdown, Enrichment, WeeklySummary } from "@/lib/types";
import { aggregateWeekly } from "@/lib/aggregation";

export function useWeeklyData(
  activities: StravaActivity[],
  zoneBreakdowns: Record<number, ActivityZoneBreakdown>,
  enrichments: Map<number, Enrichment>
): WeeklySummary[] {
  return useMemo(() => {
    if (activities.length === 0) return [];

    const zoneMap = new Map<number, ActivityZoneBreakdown>();
    for (const [id, breakdown] of Object.entries(zoneBreakdowns)) {
      zoneMap.set(Number(id), breakdown);
    }

    return aggregateWeekly(activities, zoneMap, enrichments);
  }, [activities, zoneBreakdowns, enrichments]);
}
