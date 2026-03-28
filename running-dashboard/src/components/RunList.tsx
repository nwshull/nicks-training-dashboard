"use client";
import { EnrichedActivity } from "@/lib/types";
import RunCard from "./RunCard";

interface Props {
  activities: EnrichedActivity[];
  onTagsChange: (activityId: number, tags: string[]) => void;
}

export default function RunList({ activities, onTagsChange }: Props) {
  // Sort by date descending
  const sorted = [...activities].sort(
    (a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  );

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        Recent Runs ({sorted.length})
      </h3>
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
        {sorted.map((activity) => (
          <RunCard
            key={activity.id}
            activity={activity}
            onTagsChange={onTagsChange}
          />
        ))}
        {sorted.length === 0 && (
          <p className="text-gray-400 text-sm text-center py-8">No runs found for this period.</p>
        )}
      </div>
    </div>
  );
}
