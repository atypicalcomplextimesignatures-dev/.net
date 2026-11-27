CREATE TABLE IF NOT EXISTS games (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS results (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  solved INTEGER NOT NULL,
  mistakes_remaining INTEGER NOT NULL,
  guess_count INTEGER NOT NULL,
  emojis TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  FOREIGN KEY (game_id) REFERENCES games(id)
);

CREATE INDEX IF NOT EXISTS idx_results_game_id_completed
  ON results (game_id, completed_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_results_game_player
  ON results (game_id, LOWER(player_name));
