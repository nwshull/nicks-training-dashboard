"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useActivities } from "@/hooks/useActivities";
import { useEnrichments } from "@/hooks/useEnrichments";
import { useWeeklyData } from "@/hooks/useWeeklyData";
import WeeklyMileageChart from "@/components/WeeklyMileageChart";
import PaceByZoneChart from "@/components/PaceByZoneChart";
import HeartRateZoneChart from "@/components/HeartRateZoneChart";
import AvgPaceChart from "@/components/AvgPaceChart";
import RunList from "@/components/RunList";
import WeekPicker from "@/components/WeekPicker";
import DashboardSkeleton from "@/components/DashboardSkeleton";
import AuthButton from "@/components/AuthButton";
import TrendsTab from "@/components/TrendsTab";
import { EnrichedActivity } from "@/lib/types";

type Tab = "metrics" | "trends";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [weeks, setWeeks] = useState(12);
  const [activeTab, setActiveTab] = useState<Tab>("metrics");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  const { activities, zoneBreakdowns, zoneBoundaries, isLoading: activitiesLoading } = useActivities(weeks);
  const { enrichments, updateEnrichment } = useEnrichments();
  const weeklyData = useWeeklyData(activities, zoneBreakdowns, enrichments);

  const allEnrichedActivities = useMemo((): EnrichedActivity[] => {
    return activities.map((a) => ({
      ...a,
      enrichment: enrichments.get(a.id),
      zoneBreakdown: zoneBreakdowns[a.id],
    }));
  }, [activities, enrichments, zoneBreakdowns]);

  const handleTagsChange = async (activityId: number, tags: string[]) => {
    const existing = enrichments.get(activityId);
    await updateEnrichment(activityId, tags, existing?.notes || "");
  };

  if (status === "loading" || activitiesLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Running Dashboard</h1>
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  if (session?.error === "RefreshAccessTokenError") {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-red-500 mb-4">Your Strava session expired. Please sign in again.</p>
        <AuthButton />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Running Dashboard</h1>
        <div className="flex items-center gap-6">
          <WeekPicker weeks={weeks} onWeeksChange={setWeeks} />
          <AuthButton />
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
        <button
          onClick={() => setActiveTab("metrics")}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "metrics"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          📊 Metrics
        </button>
        <button
          onClick={() => setActiveTab("trends")}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "trends"
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          📈 Trends & Insights
        </button>
      </div>

      {weeklyData.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No running data found for the last {weeks} weeks.</p>
          <p className="text-sm mt-2">Make sure you have runs logged on Strava with a heart rate monitor.</p>
        </div>
      ) : (
        <>
          {activeTab === "metrics" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <WeeklyMileageChart data={weeklyData} />
                <AvgPaceChart data={weeklyData} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PaceByZoneChart data={weeklyData} zoneBoundaries={zoneBoundaries} />
                <HeartRateZoneChart data={weeklyData} zoneBoundaries={zoneBoundaries} />
              </div>

              <RunList activities={allEnrichedActivities} onTagsChange={handleTagsChange} />
            </div>
          )}

          {activeTab === "trends" && <TrendsTab weeklyData={weeklyData} />}
        </>
      )}

      <footer className="text-center text-xs text-gray-400 mt-12 pb-4">
        Powered by Strava
      </footer>
    </div>
  );
}
