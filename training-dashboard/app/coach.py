import json
import os
from anthropic import Anthropic

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")

SYSTEM_PROMPT = """You are a personal training coach analyzing workout and step data from Apple Health.
You provide clear, actionable insights based on the data provided. Be direct and specific.

Structure your response as JSON with these fields:
{
  "summary": "1-2 sentence overall assessment",
  "highlights": ["list of 2-3 notable observations"],
  "recommendations": ["list of 2-3 specific, actionable suggestions"],
  "risk_flags": ["list of any concerns like overtraining, sudden volume jumps, or inactivity — empty array if none"]
}

Base your analysis on actual patterns in the data. Reference specific numbers.
If there isn't enough data for meaningful analysis, say so honestly."""


def analyze_training(workouts, steps_daily):
    if not ANTHROPIC_API_KEY:
        return {"error": "ANTHROPIC_API_KEY not configured"}

    workout_summary = []
    for w in workouts:
        entry = f"- {w['workout_type']} on {w['start_date'][:10]}"
        if w.get("duration_minutes"):
            entry += f", {round(w['duration_minutes'])} min"
        if w.get("total_distance_km"):
            entry += f", {round(w['total_distance_km'], 1)} km"
        if w.get("total_energy_burned_kcal"):
            entry += f", {round(w['total_energy_burned_kcal'])} kcal"
        workout_summary.append(entry)

    step_summary = []
    for s in steps_daily:
        step_summary.append(f"- {s['date']}: {s['total_steps']:,} steps")

    user_message = f"""Here is my recent training data:

**Workouts ({len(workout_summary)} total):**
{chr(10).join(workout_summary[:50]) if workout_summary else "No workouts recorded."}

**Daily Steps ({len(step_summary)} days):**
{chr(10).join(step_summary[:30]) if step_summary else "No step data recorded."}

Analyze my training and give me your assessment."""

    client = Anthropic(api_key=ANTHROPIC_API_KEY)
    message = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1024,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )

    response_text = message.content[0].text

    # Try to parse JSON from response
    try:
        # Handle case where model wraps in markdown code block
        cleaned = response_text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0].strip()
        return json.loads(cleaned)
    except (json.JSONDecodeError, IndexError):
        return {
            "summary": response_text,
            "highlights": [],
            "recommendations": [],
            "risk_flags": [],
        }
