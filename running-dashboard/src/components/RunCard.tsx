"use client";
import { EnrichedActivity, ZONE_COLORS } from "@/lib/types";
import TagSelector from "./TagSelector";

interface Props {
  activity: EnrichedActivity;
  onTagsChange: (activityId: number, tags: string[]) => void;
}

function formatPace(metersPerSecond: number): string {
  const minPerMile = 1609.344 / metersPerSecond / 60;
  const mins = Math.floor(minPerMile);
  const secs = Math.round((minPerMile - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, "0")} /mi`;
}

function formatDistance(meters: number): string {
  return (meters / 1609.344).toFixed(1);
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function RunCard({ activity, onTagsChange }: Props) {
  const date = new Date(activity.start_date_local);
  const dayStr = date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  const zb = activity.zoneBreakdown;
  const totalZoneTime = zb ? zb.zoneSeconds.reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="bg-white rounded-lg p-4 border border-gray-100 hover:border-gray-200 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-sm text-gray-500">{dayStr}</div>
          <div className="font-medium text-gray-800">{activity.name}</div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold text-gray-800">{formatDistance(activity.distance)} mi</div>
          <div className="text-gray-500">{formatDuration(activity.moving_time)}</div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-500 mb-2">
        <span>Pace: {formatPace(activity.average_speed)}</span>
        {activity.average_heartrate && <span>HR: {Math.round(activity.average_heartrate)} bpm</span>}
        {activity.suffer_score && <span>Effort: {activity.suffer_score}</span>}
      </div>

      {/* Zone bar */}
      {zb && totalZoneTime > 0 && (
        <div className="flex rounded-full h-2 overflow-hidden mb-3">
          {zb.zoneSeconds.map((seconds, i) => {
            const pct = (seconds / totalZoneTime) * 100;
            if (pct < 1) return null;
            return (
              <div
                key={i}
                style={{ width: `${pct}%`, backgroundColor: ZONE_COLORS[i] }}
                title={`Zone ${i + 1}: ${Math.round(pct)}%`}
              />
            );
          })}
        </div>
      )}

      <TagSelector
        activeTags={activity.enrichment?.tags || []}
        onTagsChange={(tags) => onTagsChange(activity.id, tags)}
      />
    </div>
  );
}
