DROP INDEX IF EXISTS idx_results_game_device;

CREATE UNIQUE INDEX IF NOT EXISTS idx_results_game_player
  ON results (game_id, LOWER(player_name));
