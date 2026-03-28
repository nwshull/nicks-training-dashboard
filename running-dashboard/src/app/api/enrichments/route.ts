import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getEnrichments, upsertEnrichment } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.athleteId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enrichments = getEnrichments(parseInt(session.athleteId));
  return NextResponse.json({ enrichments });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.athleteId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { stravaActivityId, tags, notes } = body;

  if (!stravaActivityId) {
    return NextResponse.json({ error: "Missing stravaActivityId" }, { status: 400 });
  }

  upsertEnrichment({
    stravaActivityId,
    athleteId: parseInt(session.athleteId),
    tags: tags || [],
    notes: notes || "",
  });

  return NextResponse.json({ success: true });
}
