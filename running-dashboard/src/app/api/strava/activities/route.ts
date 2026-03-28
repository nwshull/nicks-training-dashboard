import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchAllActivities, fetchActivityStreams } from "@/lib/strava";
import { getCachedZoneBreakdown, cacheZoneBreakdown } from "@/lib/db";
import { calculateZoneBreakdown, calculateZoneBoundaries } from "@/lib/zones";
import { fetchAthleteZones } from "@/lib/strava";
import { ActivityZoneBreakdown, ZoneBoundary } from "@/lib/types";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const weeks = parseInt(searchParams.get("weeks") || "12");
  const includeZones = searchParams.get("zones") !== "false";

  // Fetch activities for the requested time window
  const now = Math.floor(Date.now() / 1000);
  const after = now - weeks * 7 * 24 * 60 * 60;

  try {
    const activities = await fetchAllActivities(session.accessToken, after);
    const runs = activities.filter(
      (a) => a.type === "Run" || a.sport_type === "Run" || a.type === "VirtualRun"
    );

    let zoneBreakdowns: Record<number, ActivityZoneBreakdown> = {};
    let zones: ZoneBoundary[] | null = null;

    if (includeZones) {
      // Get HR zones
      const stravaZones = await fetchAthleteZones(session.accessToken);
      if (stravaZones) {
        zones = stravaZones;
      } else {
        // Fallback: estimate max HR from data
        const maxObserved = Math.max(...runs.filter((r) => r.max_heartrate).map((r) => r.max_heartrate!));
        zones = calculateZoneBoundaries(maxObserved > 0 ? maxObserved : 190);
      }

      // Process zone data for runs with HR data
      let streamFetches = 0;
      const MAX_STREAM_FETCHES = 30;

      console.log(`[zones] Processing ${runs.length} runs, ${runs.filter(r => r.has_heartrate).length} with HR data`);

      for (const run of runs) {
        if (!run.has_heartrate) continue;

        // Check cache first
        const cached = getCachedZoneBreakdown(run.id);
        if (cached) {
          zoneBreakdowns[run.id] = cached;
          continue;
        }

        // Fetch streams and calculate
        if (streamFetches < MAX_STREAM_FETCHES) {
          try {
            streamFetches++;
            const streams = await fetchActivityStreams(session.accessToken, run.id);
            if (streams) {
              const breakdown = calculateZoneBreakdown(
                run.id,
                streams.heartrate,
                streams.time,
                streams.distance,
                zones
              );
              cacheZoneBreakdown(breakdown);
              zoneBreakdowns[run.id] = breakdown;
            } else {
              console.log(`[zones] No stream data for activity ${run.id}`);
            }
          } catch (err) {
            console.error(`[zones] Error fetching streams for activity ${run.id}:`, err);
          }
        }
      }

      console.log(`[zones] Fetched ${streamFetches} streams, total breakdowns: ${Object.keys(zoneBreakdowns).length}`);
    }

    return NextResponse.json({ activities: runs, zoneBreakdowns, zoneBoundaries: includeZones ? zones : null });
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json({ error: "Failed to fetch activities" }, { status: 500 });
  }
}
