CREATE TABLE wishlist_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  phone TEXT NOT NULL,
  class_id TEXT NOT NULL,
  referral_code TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX wishlist_entries_created_at ON wishlist_entries (created_at);

CREATE TABLE referral_codes (
  code TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
INSERT INTO referral_codes (code) VALUES ('NIHAO'), ('TEMAN'), ('MANDARIN');
