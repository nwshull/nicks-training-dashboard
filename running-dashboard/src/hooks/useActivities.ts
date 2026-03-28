"use client";
import useSWR from "swr";
import { StravaActivity, ActivityZoneBreakdown, ZoneBoundary } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useActivities(weeks = 12) {
  const { data, error, isLoading, mutate } = useSWR<{
    activities: StravaActivity[];
    zoneBreakdowns: Record<number, ActivityZoneBreakdown>;
    zoneBoundaries: ZoneBoundary[] | null;
  }>(`/api/strava/activities?weeks=${weeks}`, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });

  return {
    activities: data?.activities || [],
    zoneBreakdowns: data?.zoneBreakdowns || {},
    zoneBoundaries: data?.zoneBoundaries || null,
    isLoading,
    error,
    mutate,
  };
}
