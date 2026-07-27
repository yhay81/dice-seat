PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS listings (
  id TEXT PRIMARY KEY,
  manage_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed', 'hidden')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 60),
  recruit_role TEXT NOT NULL CHECK (recruit_role IN ('pl', 'gm')),
  tags_json TEXT NOT NULL,
  system TEXT NOT NULL CHECK (
    system IN ('coc7', 'sw25', 'emoklore', 'shinobigami', 'insane', 'dnd5e', 'other')
  ),
  platform TEXT NOT NULL CHECK (length(platform) BETWEEN 1 AND 40),
  seats INTEGER NOT NULL CHECK (seats BETWEEN 1 AND 6),
  play_style TEXT NOT NULL CHECK (play_style IN ('voice', 'text', 'mixed', 'either')),
  slots_json TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 160),
  contact_url TEXT NOT NULL CHECK (length(contact_url) <= 240),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  closed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_listings_active
  ON listings (status, expires_at, created_at DESC);

CREATE TABLE IF NOT EXISTS listing_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reporter_hash TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (
    reason IN ('unsafe_link', 'inaccurate', 'expired', 'personal_data', 'adult_content')
  ),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (listing_id, reporter_hash)
);

CREATE INDEX IF NOT EXISTS idx_reports_listing ON listing_reports (listing_id);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_hash TEXT NOT NULL,
  event_name TEXT NOT NULL CHECK (
    event_name IN ('visited', 'listing_created', 'message_copied', 'contact_opened', 'returned')
  ),
  occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_events_occurred_at ON events (occurred_at);
CREATE INDEX IF NOT EXISTS idx_events_name_time ON events (event_name, occurred_at);
CREATE INDEX IF NOT EXISTS idx_events_user_time ON events (user_hash, occurred_at);
