import { StravaActivity, EnrichedActivity, WeeklySummary, Enrichment, ActivityZoneBreakdown } from "./types";
import { calculateRelativeEffort } from "./zones";

const METERS_PER_MILE = 1609.344;

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatWeekLabel(monday: Date): string {
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  if (monday.getMonth() === sunday.getMonth()) {
    return `${months[monday.getMonth()]} ${monday.getDate()}-${sunday.getDate()}`;
  }
  return `${months[monday.getMonth()]} ${monday.getDate()}-${months[sunday.getMonth()]} ${sunday.getDate()}`;
}

export function aggregateWeekly(
  activities: StravaActivity[],
  zoneData: Map<number, ActivityZoneBreakdown>,
  enrichments: Map<number, Enrichment>
): WeeklySummary[] {
  // Group by week
  const weekMap = new Map<string, EnrichedActivity[]>();

  const runs = activities.filter(
    (a) => a.type === "Run" || a.sport_type === "Run" || a.type === "VirtualRun"
  );

  for (const activity of runs) {
    const date = new Date(activity.start_date);
    const monday = getMonday(date);
    const key = monday.toISOString().slice(0, 10);

    const enriched: EnrichedActivity = {
      ...activity,
      enrichment: enrichments.get(activity.id),
      zoneBreakdown: zoneData.get(activity.id),
    };

    if (!weekMap.has(key)) weekMap.set(key, []);
    weekMap.get(key)!.push(enriched);
  }

  // Build summaries
  const summaries: WeeklySummary[] = [];

  for (const [weekStart, weekActivities] of weekMap) {
    const monday = new Date(weekStart + "T00:00:00");
    const totalDistance = weekActivities.reduce((s, a) => s + a.distance, 0) / METERS_PER_MILE;
    const totalTime = weekActivities.reduce((s, a) => s + a.moving_time, 0);

    // Aggregate zone data
    const totalZoneSeconds: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    const totalZoneDistance: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    let hasZoneData = false;

    for (const a of weekActivities) {
      const zb = a.zoneBreakdown;
      if (zb) {
        hasZoneData = true;
        for (let i = 0; i < 5; i++) {
          totalZoneSeconds[i] += zb.zoneSeconds[i];
          if (zb.zonePace[i] !== null) {
            // Reverse-calculate distance from pace and time
            const miles = zb.zoneSeconds[i] / 60 / zb.zonePace[i]!;
            totalZoneDistance[i] += miles;
          }
        }
      }
    }

    // Zone distribution as percentages
    const totalZoneTime = totalZoneSeconds.reduce((a, b) => a + b, 0);
    const zoneDistribution: [number, number, number, number, number] = [0, 0, 0, 0, 0];
    if (totalZoneTime > 0) {
      for (let i = 0; i < 5; i++) {
        zoneDistribution[i] = Math.round((totalZoneSeconds[i] / totalZoneTime) * 100);
      }
    }

    // Average pace by zone
    const avgPaceByZone: [number | null, number | null, number | null, number | null, number | null] = [
      null, null, null, null, null,
    ];
    for (let i = 0; i < 5; i++) {
      if (totalZoneDistance[i] > 0 && totalZoneSeconds[i] > 0) {
        avgPaceByZone[i] = totalZoneSeconds[i] / 60 / totalZoneDistance[i];
      }
    }

    // Relative effort: use Strava suffer_score if available, otherwise calculate
    let relativeEffort = weekActivities.reduce((s, a) => s + (a.suffer_score || 0), 0);
    if (relativeEffort === 0 && hasZoneData) {
      relativeEffort = Math.round(calculateRelativeEffort(totalZoneSeconds));
    }

    // Average pace (min/mile) for the week
    const avgPace = totalDistance > 0 ? (totalTime / 60) / totalDistance : 0;

    summaries.push({
      weekStart,
      weekLabel: formatWeekLabel(monday),
      totalDistance: Math.round(totalDistance * 10) / 10,
      totalTime,
      runCount: weekActivities.length,
      relativeEffort,
      zoneDistribution,
      avgPaceByZone,
      avgPace: Math.round(avgPace * 100) / 100,
      activities: weekActivities,
    });
  }

  // Sort by week ascending
  summaries.sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  return summaries;
}
