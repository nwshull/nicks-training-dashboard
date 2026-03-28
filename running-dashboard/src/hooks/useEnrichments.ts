"use client";
import useSWR from "swr";
import { Enrichment } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export function useEnrichments() {
  const { data, error, isLoading, mutate } = useSWR<{ enrichments: Enrichment[] }>(
    "/api/enrichments",
    fetcher,
    { revalidateOnFocus: false }
  );

  const enrichmentMap = new Map<number, Enrichment>();
  if (data?.enrichments) {
    for (const e of data.enrichments) {
      enrichmentMap.set(e.stravaActivityId, e);
    }
  }

  const updateEnrichment = async (stravaActivityId: number, tags: string[], notes: string) => {
    await fetch("/api/enrichments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stravaActivityId, tags, notes }),
    });
    mutate();
  };

  return {
    enrichments: enrichmentMap,
    isLoading,
    error,
    updateEnrichment,
  };
}
