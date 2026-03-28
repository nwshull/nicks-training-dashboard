import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Anthropic from "@anthropic-ai/sdk";
import { WeeklySummary } from "@/lib/types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function formatPace(minPerMile: number): string {
  if (!minPerMile || minPerMile <= 0) return "N/A";
  const mins = Math.floor(minPerMile);
  const secs = Math.round((minPerMile - mins) * 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function buildPrompt(weeklyData: WeeklySummary[]): string {
  const recent = weeklyData.slice(-12); // Last 12 weeks max

  const weekSummaries = recent.map((w) => {
    const taggedRuns = w.activities.filter((a) => a.enrichment?.tags?.length);
    const tagInfo = taggedRuns.length > 0
      ? ` | Tags: ${taggedRuns.flatMap((a) => a.enrichment!.tags).join(", ")}`
      : "";

    const runTypes = w.activities.map((a) => {
      const dist = (a.distance / 1609.344).toFixed(1);
      const pace = a.moving_time > 0 ? formatPace((a.moving_time / 60) / (a.distance / 1609.344)) : "N/A";
      const hr = a.average_heartrate ? `HR:${Math.round(a.average_heartrate)}` : "";
      return `${dist}mi@${pace} ${hr}`.trim();
    });

    return [
      `Week ${w.weekLabel}: ${w.totalDistance.toFixed(1)}mi total, ${w.runCount} runs, avg pace ${formatPace(w.avgPace)}, effort ${w.relativeEffort}`,
      `  Zones: Z1=${w.zoneDistribution[0]}% Z2=${w.zoneDistribution[1]}% Z3=${w.zoneDistribution[2]}% Z4=${w.zoneDistribution[3]}% Z5=${w.zoneDistribution[4]}%`,
      `  Runs: ${runTypes.join(" | ")}`,
      tagInfo ? `  ${tagInfo.trim()}` : null,
    ].filter(Boolean).join("\n");
  });

  return `You are an expert running coach analyzing a runner's training data. Analyze the following weekly summaries and provide actionable insights.

TRAINING DATA (most recent ${recent.length} weeks):
${weekSummaries.join("\n\n")}

Provide your analysis in the following JSON format (no markdown, just raw JSON):
{
  "summary": "2-3 sentence overall assessment of current training status and trajectory",
  "weeklyInsight": "1-2 sentence analysis of the most recent week specifically",
  "trends": [
    "trend observation 1",
    "trend observation 2",
    "trend observation 3"
  ],
  "recommendations": [
    {
      "type": "long_run" | "easy_run" | "tempo" | "threshold" | "recovery" | "mileage" | "general",
      "priority": "high" | "medium" | "low",
      "title": "short recommendation title",
      "detail": "specific actionable recommendation with numbers/paces when possible"
    }
  ],
  "runTypeBreakdown": {
    "current": "description of current run type distribution",
    "ideal": "what the ideal distribution would look like for this runner",
    "adjustment": "specific adjustment to make"
  },
  "zoneAnalysis": {
    "observation": "what the heart rate zone data tells us",
    "suggestion": "what to focus on zone-wise"
  },
  "riskFlags": ["any injury risk or overtraining signals, or empty array if none"]
}

Be specific with paces, distances, and percentages. Reference the actual data. If tags indicate stress, illness, or travel, factor that into your analysis.`;
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "your_anthropic_api_key_here") {
    return NextResponse.json(
      { error: "Anthropic API key not configured. Add ANTHROPIC_API_KEY to .env.local" },
      { status: 500 }
    );
  }

  try {
    const { weeklyData } = (await req.json()) as { weeklyData: WeeklySummary[] };

    if (!weeklyData || weeklyData.length < 2) {
      return NextResponse.json(
        { error: "Need at least 2 weeks of data for analysis" },
        { status: 400 }
      );
    }

    const prompt = buildPrompt(weeklyData);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      system: "You are an expert running coach. Respond only with valid JSON, no markdown formatting or code fences.",
    });

    const content = message.content[0];
    const text = content.type === "text" ? content.text : "{}";

    // Parse JSON, stripping any markdown code fences just in case
    const cleaned = text.replace(/```json?\n?/g, "").replace(/```\n?/g, "").trim();
    const analysis = JSON.parse(cleaned);

    return NextResponse.json({ analysis });
  } catch (error: unknown) {
    console.error("Analysis error:", error);
    const message = error instanceof Error ? error.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
