import { StravaActivity } from "./types";

const STRAVA_API = "https://www.strava.com/api/v3";

export async function fetchActivities(
  accessToken: string,
  after?: number,
  before?: number,
  page = 1,
  perPage = 100
): Promise<StravaActivity[]> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });
  if (after) params.set("after", String(after));
  if (before) params.set("before", String(before));

  const res = await fetch(`${STRAVA_API}/athlete/activities?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Strava API error: ${res.status} ${await res.text()}`);
  }

  return res.json();
}

export async function fetchAllActivities(
  accessToken: string,
  after?: number,
  before?: number
): Promise<StravaActivity[]> {
  const allActivities: StravaActivity[] = [];
  let page = 1;

  while (true) {
    const batch = await fetchActivities(accessToken, after, before, page, 100);
    allActivities.push(...batch);
    if (batch.length < 100) break;
    page++;
  }

  return allActivities;
}

export async function fetchActivityStreams(
  accessToken: string,
  activityId: number
): Promise<{
  heartrate: number[];
  time: number[];
  distance: number[];
} | null> {
  const res = await fetch(
    `${STRAVA_API}/activities/${activityId}/streams?keys=heartrate,time,distance&key_by_type=true`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`Strava streams error: ${res.status}`);
  }

  const data = await res.json();

  // With key_by_type=true, Strava returns an object keyed by stream type
  if (data.heartrate && data.time && data.distance) {
    return {
      heartrate: data.heartrate.data,
      time: data.time.data,
      distance: data.distance.data,
    };
  }

  // Fallback: Strava may return an array of stream objects without key_by_type
  if (Array.isArray(data)) {
    const hrStream = data.find((s: { type: string }) => s.type === "heartrate");
    const timeStream = data.find((s: { type: string }) => s.type === "time");
    const distStream = data.find((s: { type: string }) => s.type === "distance");
    if (!hrStream || !timeStream || !distStream) return null;
    return {
      heartrate: hrStream.data,
      time: timeStream.data,
      distance: distStream.data,
    };
  }

  return null;
}

export async function fetchAthleteZones(
  accessToken: string
): Promise<{ zone: number; min: number; max: number; name: string }[] | null> {
  const res = await fetch(`${STRAVA_API}/athlete/zones`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) return null;

  const data = await res.json();
  const hrZones = data.heart_rate?.zones;
  if (!hrZones || hrZones.length === 0) return null;

  const names = ["Recovery", "Aerobic", "Tempo", "Threshold", "VO2max"];
  return hrZones.slice(0, 5).map((z: { min: number; max: number }, i: number) => ({
    zone: i + 1,
    min: z.min,
    max: z.max,
    name: names[i] || `Zone ${i + 1}`,
  }));
}
