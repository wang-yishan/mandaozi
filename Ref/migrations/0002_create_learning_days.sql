CREATE TABLE learning_days (
  date TEXT PRIMARY KEY,
  xp INTEGER NOT NULL DEFAULT 0,
  target_xp INTEGER NOT NULL DEFAULT 60,
  missions TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
