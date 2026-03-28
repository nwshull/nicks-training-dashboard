export interface StravaActivity {
  id: number;
  name: string;
  type: string;
  sport_type: string;
  start_date: string;
  start_date_local: string;
  distance: number; // meters
  moving_time: number; // seconds
  elapsed_time: number;
  average_heartrate?: number;
  max_heartrate?: number;
  suffer_score?: number;
  average_speed: number; // m/s
  has_heartrate: boolean;
}

export interface ZoneBoundary {
  zone: number; // 1-5
  min: number; // bpm
  max: number; // bpm
  name: string;
}

export interface ActivityZoneBreakdown {
  activityId: number;
  zoneSeconds: [number, number, number, number, number]; // z1-z5
  zonePace: [number | null, number | null, number | null, number | null, number | null]; // min/mile per zone, null if no data
}

export interface WeeklySummary {
  weekStart: string; // ISO date of Monday
  weekLabel: string; // "Mar 3-9"
  totalDistance: number; // miles
  totalTime: number; // seconds
  runCount: number;
  relativeEffort: number;
  zoneDistribution: [number, number, number, number, number]; // percentages
  avgPaceByZone: [number | null, number | null, number | null, number | null, number | null];
  avgPace: number; // min/mile
  activities: EnrichedActivity[];
}

export interface Enrichment {
  stravaActivityId: number;
  athleteId: number;
  tags: string[];
  notes: string;
}

export interface EnrichedActivity extends StravaActivity {
  enrichment?: Enrichment;
  zoneBreakdown?: ActivityZoneBreakdown;
}

export const PRESET_TAGS = [
  "stressed",
  "sick",
  "traveling",
  "race",
  "easy",
  "workout",
  "long run",
  "recovery",
  "altitude",
  "hot weather",
  "cold weather",
  "sleep deprived",
] as const;

export const ZONE_COLORS = [
  "#94a3b8", // Z1 - gray/recovery
  "#3b82f6", // Z2 - blue/aerobic
  "#22c55e", // Z3 - green/tempo
  "#f59e0b", // Z4 - amber/threshold
  "#ef4444", // Z5 - red/VO2max
];

export const ZONE_NAMES = ["Recovery", "Aerobic", "Tempo", "Threshold", "VO2max"];
