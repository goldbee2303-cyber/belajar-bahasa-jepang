DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE progress (
  item_key TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  status TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
