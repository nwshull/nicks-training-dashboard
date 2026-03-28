import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { fetchAthleteZones } from "@/lib/strava";
import { calculateZoneBoundaries } from "@/lib/zones";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const zones = await fetchAthleteZones(session.accessToken);
    if (zones) {
      return NextResponse.json({ zones, source: "strava" });
    }

    // Fallback to calculated zones
    const fallback = calculateZoneBoundaries(190);
    return NextResponse.json({ zones: fallback, source: "estimated" });
  } catch (error) {
    console.error("Error fetching zones:", error);
    return NextResponse.json({ error: "Failed to fetch zones" }, { status: 500 });
  }
}
