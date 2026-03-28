import { ZoneBoundary, ActivityZoneBreakdown } from "./types";

const DEFAULT_ZONE_PERCENTS = [
  { zone: 1, min: 0.5, max: 0.6, name: "Recovery" },
  { zone: 2, min: 0.6, max: 0.7, name: "Aerobic" },
  { zone: 3, min: 0.7, max: 0.8, name: "Tempo" },
  { zone: 4, min: 0.8, max: 0.9, name: "Threshold" },
  { zone: 5, min: 0.9, max: 1.0, name: "VO2max" },
];

export function calculateZoneBoundaries(maxHr: number): ZoneBoundary[] {
  return DEFAULT_ZONE_PERCENTS.map((z) => ({
    zone: z.zone,
    min: Math.round(maxHr * z.min),
    max: Math.round(maxHr * z.max),
    name: z.name,
  }));
}

export function classifyHeartRate(hr: number, zones: ZoneBoundary[]): number {
  for (const zone of zones) {
    if (hr >= zone.min && hr < zone.max) return zone.zone;
  }
  // If above zone 5 max, it's still zone 5
  if (hr >= zones[4].max) return 5;
  // Below zone 1 min
  return 1;
}

export function calculateZoneBreakdown(
  activityId: number,
  hrStream: number[],
  timeStream: number[],
  distStream: number[],
  zones: ZoneBoundary[]
): ActivityZoneBreakdown {
  const zoneSeconds: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  const zoneDistance: [number, number, number, number, number] = [0, 0, 0, 0, 0];

  for (let i = 1; i < hrStream.length; i++) {
    const zone = classifyHeartRate(hrStream[i], zones);
    const dt = timeStream[i] - timeStream[i - 1];
    const dd = distStream[i] - distStream[i - 1];

    zoneSeconds[zone - 1] += dt;
    zoneDistance[zone - 1] += dd;
  }

  // Calculate pace (min/mile) for each zone
  const METERS_PER_MILE = 1609.344;
  const zonePace: [number | null, number | null, number | null, number | null, number | null] = [
    null, null, null, null, null,
  ];

  for (let i = 0; i < 5; i++) {
    if (zoneDistance[i] > 0 && zoneSeconds[i] > 0) {
      const miles = zoneDistance[i] / METERS_PER_MILE;
      const minutes = zoneSeconds[i] / 60;
      zonePace[i] = minutes / miles;
    }
  }

  return { activityId, zoneSeconds, zonePace };
}

export function calculateRelativeEffort(
  zoneSeconds: [number, number, number, number, number]
): number {
  const weights = [1, 1.5, 2, 3, 4];
  return zoneSeconds.reduce((sum, s, i) => sum + (s / 60) * weights[i], 0);
}
