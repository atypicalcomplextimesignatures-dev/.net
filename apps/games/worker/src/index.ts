export interface Env {
  DB: D1Database;
  ADMIN_SECRET?: string;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

async function handleGet(url: URL, env: Env): Promise<Response> {
  const action = url.searchParams.get('action') || '';

  if (action === 'getGame') {
    const gameId = (url.searchParams.get('id') || '').trim().toLowerCase();
    if (!gameId) {
      return jsonResponse({ success: false, error: 'Game ID required' }, 400);
    }

    const gameRow = await env.DB.prepare(
      'SELECT id, title, data, created_at FROM games WHERE id = ?1'
    )
      .bind(gameId)
      .first<{ id: string; title: string; data: string; created_at: string }>();

    if (!gameRow) {
      return jsonResponse({ success: false, error: 'Game not found' }, 404);
    }

    const { results: resultRows } = await env.DB.prepare(
      `SELECT id, game_id, player_name, solved, mistakes_remaining, guess_count, emojis, completed_at
       FROM results
       WHERE game_id = ?1
       ORDER BY completed_at DESC
       LIMIT 200`
    )
      .bind(gameId)
      .all<{
        id: string;
        game_id: string;
        player_name: string;
        solved: number;
        mistakes_remaining: number;
        guess_count: number;
        emojis: string;
        completed_at: string;
      }>();

    const results = (resultRows || []).map((row) => ({
      id: row.id,
      gameId: row.game_id,
      playerName: row.player_name,
      solved: Boolean(row.solved),
      mistakesRemaining: Number(row.mistakes_remaining),
      guessCount: Number(row.guess_count),
      emojis: row.emojis,
      completedAt: row.completed_at,
    }));

    return jsonResponse({
      success: true,
      game: JSON.parse(gameRow.data),
      results,
    });
  }

  if (action === 'checkId') {
    const gameId = (url.searchParams.get('id') || '').trim().toLowerCase();
    if (!gameId) {
      return jsonResponse({ success: false, error: 'ID required' }, 400);
    }

    const row = await env.DB.prepare('SELECT 1 FROM games WHERE id = ?1')
      .bind(gameId)
      .first();

    return jsonResponse({ success: true, exists: Boolean(row) });
  }

  if (action === 'listRecent') {
    const adminSecret = env.ADMIN_SECRET || '';
    if (!adminSecret || url.searchParams.get('secret') !== adminSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    }

    const { results } = await env.DB.prepare(
      'SELECT id, title, created_at as createdAt FROM games ORDER BY created_at DESC LIMIT 20'
    ).all();

    return jsonResponse({ success: true, games: results || [] });
  }

  return jsonResponse(
    { success: false, error: 'Invalid action. Use getGame, checkId, or listRecent.' },
    400
  );
}

async function handlePost(request: Request, env: Env): Promise<Response> {
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ success: false, error: 'Invalid JSON body' }, 400);
  }

  const action = String(payload.action || '');

  if (action === 'createGame') {
    const adminSecret = env.ADMIN_SECRET || '';
    if (!adminSecret) {
      return jsonResponse(
        { success: false, error: 'ADMIN_SECRET is not configured on the Worker.' },
        500
      );
    }
    if (String(payload.secret || '') !== adminSecret) {
      return jsonResponse({ success: false, error: 'Invalid admin passcode.' }, 401);
    }

    const gameId = String(payload.id || '').trim().toLowerCase();
    const title = String(payload.title || 'Untitled Puzzle').trim().slice(0, 80);
    const categories = payload.categories;

    if (!gameId || !/^[a-z0-9-_]+$/.test(gameId)) {
      return jsonResponse(
        {
          success: false,
          error: 'Invalid ID. Use lowercase letters, numbers, hyphens, and underscores only.',
        },
        400
      );
    }

    if (!Array.isArray(categories) || categories.length !== 4) {
      return jsonResponse(
        { success: false, error: 'Must provide exactly 4 categories.' },
        400
      );
    }

    const existing = await env.DB.prepare('SELECT 1 FROM games WHERE id = ?1')
      .bind(gameId)
      .first();
    if (existing) {
      return jsonResponse(
        {
          success: false,
          error: 'A game with this ID already exists. Please choose a different ID.',
        },
        409
      );
    }

    const createdAt = new Date().toISOString();
    const gameRecord = {
      id: gameId,
      title,
      categories,
      createdAt,
    };

    await env.DB.prepare(
      'INSERT INTO games (id, title, data, created_at) VALUES (?1, ?2, ?3, ?4)'
    )
      .bind(gameId, title, JSON.stringify(gameRecord), createdAt)
      .run();

    return jsonResponse({
      success: true,
      id: gameId,
      message: 'Game published successfully!',
    });
  }

  if (action === 'submitResult') {
    const gameId = String(payload.gameId || '').trim().toLowerCase();
    if (!gameId) {
      return jsonResponse({ success: false, error: 'Missing gameId' }, 400);
    }

    const existing = await env.DB.prepare('SELECT 1 FROM games WHERE id = ?1')
      .bind(gameId)
      .first();
    if (!existing) {
      return jsonResponse({ success: false, error: 'Game not found' }, 404);
    }

    const playerName = String(payload.playerName || 'Anonymous').trim().slice(0, 50);
    const solved = payload.solved ? 1 : 0;
    const mistakesRemaining = Number(payload.mistakesRemaining ?? 0);
    const guessCount = Number(payload.guessCount ?? 0);
    const emojis = String(payload.emojis || '').trim().slice(0, 500);
    const completedAt = new Date().toISOString();
    const resultId = crypto.randomUUID();

    const alreadySubmitted = await env.DB.prepare(
      'SELECT 1 FROM results WHERE game_id = ?1 AND LOWER(player_name) = LOWER(?2)'
    )
      .bind(gameId, playerName)
      .first();
    if (alreadySubmitted) {
      return jsonResponse(
        { success: false, error: 'A score for this name has already been submitted for this puzzle.' },
        409
      );
    }

    await env.DB.prepare(
      `INSERT INTO results (id, game_id, player_name, solved, mistakes_remaining, guess_count, emojis, completed_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
    )
      .bind(
        resultId,
        gameId,
        playerName,
        solved,
        mistakesRemaining,
        guessCount,
        emojis,
        completedAt
      )
      .run();

    return jsonResponse({ success: true, resultId });
  }

  return jsonResponse({ success: false, error: `Unknown action: ${action}` }, 400);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      if (request.method === 'GET') {
        return await handleGet(new URL(request.url), env);
      }
      if (request.method === 'POST') {
        return await handlePost(request, env);
      }
      return jsonResponse({ success: false, error: 'Method not allowed' }, 405);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal server error';
      return jsonResponse({ success: false, error: message }, 500);
    }
  },
};
