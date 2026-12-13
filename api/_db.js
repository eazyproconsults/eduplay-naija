// Database helper shared by the API routes. Files starting with "_" are not routes on Vercel.
// Works with any Postgres: Neon or Supabase (from the Vercel Marketplace), or your own.
import pg from 'pg';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
let pool = null;
let ready = null;

export function db() {
  if (!url) throw Object.assign(new Error('No database: set DATABASE_URL in the Vercel project settings.'), { status: 503 });
  if (!pool) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
    pool = new pg.Pool({
      connectionString: url, max: 3,
      ssl: local ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

// Creates the tables the first time, so there is no separate setup step.
export function ensureSchema() {
  ready ||= db().query(`
    CREATE TABLE IF NOT EXISTS events (
      id          uuid PRIMARY KEY,
      device      uuid NOT NULL,
      player      uuid,
      type        text NOT NULL,
      grade       smallint,
      subject     text,
      topic       text,
      game        text,
      mode        text,
      correct     integer,
      total       integer,
      ms          integer,
      won         boolean,
      stars       smallint,
      data        jsonb,
      client_at   timestamptz NOT NULL,
      received_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS events_client_at ON events (client_at);
    CREATE INDEX IF NOT EXISTS events_type ON events (type, client_at);
    CREATE TABLE IF NOT EXISTS saves (
      id         text PRIMARY KEY,
      auth_hash  text NOT NULL,
      blob       text NOT NULL,
      version    integer NOT NULL DEFAULT 1,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS leaderboard (
      id         uuid PRIMARY KEY,
      nick       text NOT NULL,
      avatar     text NOT NULL,
      grade      smallint NOT NULL,
      week       text NOT NULL,
      week_xp    integer NOT NULL DEFAULT 0,
      xp         integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS leaderboard_week ON leaderboard (week, week_xp DESC);
    CREATE INDEX IF NOT EXISTS leaderboard_xp ON leaderboard (xp DESC);
  `).catch((e) => { ready = null; throw e; });
  return ready;
}
