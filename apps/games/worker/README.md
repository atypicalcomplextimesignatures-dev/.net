# Games API (Cloudflare Worker + D1)

Drop-in replacement for the Google Apps Script backend using Cloudflare Workers + D1 (free tier).

## Setup

From `apps/games/worker`:

```bash
# 1. Log in to Cloudflare
npx wrangler login

# 2. Create the D1 database and copy the returned database_id into wrangler.toml
npx wrangler d1 create games-db

# 3. Create the tables in D1
npx wrangler d1 execute games-db --remote --file=./schema.sql

# 4. Set your admin passcode for creating puzzles
npx wrangler secret put ADMIN_SECRET

# 5. Deploy the Worker
npx wrangler deploy
```

`wrangler deploy` will print your Worker URL (e.g. `https://games-api.<your-subdomain>.workers.dev`).

- Set `API_URL` in `apps/games/src/scripts/app.ts` to your Worker URL and rebuild.
- Optionally, in the Cloudflare Dashboard under `svenja.dev` → **Workers Routes**, route `games.svenja.dev/api*` to `games-api` and set `API_URL = 'https://games.svenja.dev/api'`.
