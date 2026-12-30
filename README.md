# alexknipfer.com

Personal portfolio site built with [TanStack Start](https://tanstack.com/start), React 19, Tailwind CSS v4, and Biome. Previously Next.js (see `AGENTS.md` for migration notes).

Single page: intro, live GitHub activity, and experience — no separate routes.

## Running locally

```bash
pnpm install
pnpm dev
```

No environment variables are required. To enable the extras, set them in `.env.local`:

| Variable | Purpose |
| --- | --- |
| `SPOTIFY_CLIENT_ID` | Footer "Now Playing" widget |
| `SPOTIFY_CLIENT_SECRET` | Footer "Now Playing" widget |
| `SPOTIFY_REFRESH_TOKEN` | Footer "Now Playing" widget |
| `GITHUB_TOKEN` | Live GitHub stats (fine-grained PAT, **Public Repositories (read-only)**, no extra permissions) |

Without `GITHUB_TOKEN` the GitHub section still works via unauthenticated requests (60/hour, fine for local dev) but the contributions stat is omitted. Without the Spotify trio the footer shows "Not currently playing".

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Dev server on http://127.0.0.1:3000 (Spotify rejects `localhost` redirect URIs) |
| `pnpm build` / `pnpm start` | Production build / run it |
| `pnpm typecheck` | TypeScript |
| `pnpm check` | Biome lint + format check |

Deployed on Vercel (`vercel.json`, Nitro).
