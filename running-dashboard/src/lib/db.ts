import Database from "better-sqlite3";
import path from "path";
import { Enrichment, ActivityZoneBreakdown } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "running-dashboard.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS enrichments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      strava_activity_id INTEGER NOT NULL UNIQUE,
      athlete_id INTEGER NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_enrichments_athlete ON enrichments(athlete_id);

    CREATE TABLE IF NOT EXISTS zone_cache (
      activity_id INTEGER PRIMARY KEY,
      zone_seconds TEXT NOT NULL,
      zone_pace TEXT NOT NULL,
      cached_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

export function getEnrichments(athleteId: number): Enrichment[] {
  const rows = getDb()
    .prepare("SELECT strava_activity_id, athlete_id, tags, notes FROM enrichments WHERE athlete_id = ?")
    .all(athleteId) as { strava_activity_id: number; athlete_id: number; tags: string; notes: string }[];

  return rows.map((r) => ({
    stravaActivityId: r.strava_activity_id,
    athleteId: r.athlete_id,
    tags: JSON.parse(r.tags),
    notes: r.notes,
  }));
}

export function upsertEnrichment(enrichment: Enrichment): void {
  getDb()
    .prepare(
      `INSERT INTO enrichments (strava_activity_id, athlete_id, tags, notes, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(strava_activity_id) DO UPDATE SET
         tags = excluded.tags,
         notes = excluded.notes,
         updated_at = datetime('now')`
    )
    .run(
      enrichment.stravaActivityId,
      enrichment.athleteId,
      JSON.stringify(enrichment.tags),
      enrichment.notes
    );
}

export function getCachedZoneBreakdown(activityId: number): ActivityZoneBreakdown | null {
  const row = getDb()
    .prepare("SELECT zone_seconds, zone_pace FROM zone_cache WHERE activity_id = ?")
    .get(activityId) as { zone_seconds: string; zone_pace: string } | undefined;

  if (!row) return null;

  return {
    activityId,
    zoneSeconds: JSON.parse(row.zone_seconds),
    zonePace: JSON.parse(row.zone_pace),
  };
}

export function cacheZoneBreakdown(breakdown: ActivityZoneBreakdown): void {
  getDb()
    .prepare(
      `INSERT OR REPLACE INTO zone_cache (activity_id, zone_seconds, zone_pace, cached_at)
       VALUES (?, ?, ?, datetime('now'))`
    )
    .run(
      breakdown.activityId,
      JSON.stringify(breakdown.zoneSeconds),
      JSON.stringify(breakdown.zonePace)
    );
}
