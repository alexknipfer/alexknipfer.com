<!-- intent-skills:start -->

## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:

- Run `pnpm --silent intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm --silent intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

Note: use `pnpm intent` (the `package.json` script), not `pnpm exec intent`.

`@tanstack/devtools-vite` publishes a stray `bin/intent.js` that imports
`@tanstack/intent/intent-library` — a subpath that exists in no published version of
`@tanstack/intent` (verified 0.2.0–0.5.5). pnpm links that shim to `node_modules/.bin/intent`,
where it wins over the real CLI, so `pnpm exec intent` dies with
`ERR_PACKAGE_PATH_NOT_EXPORTED`. No pnpm setting reorders this: `publicHoistPattern` hoists the
package but does not relink the bin, and `devtools-vite` declares no `@tanstack/intent` dependency.

The `package.json` script sidesteps the shim by invoking the CLI by path. Consequences:

- Ignore the `pnpm exec intent load …` hints that `intent list` prints — the CLI generates them
  from a hardcoded `pnpm: "pnpm exec intent"` template and cannot know the bin is shadowed.
- `intent install` regenerates the block above with those same `pnpm exec` commands. Re-apply the
  `pnpm --silent intent …` form after running it.
- Re-check this note when `@tanstack/devtools-vite` is upgraded; if the stray bin is removed,
  `pnpm exec intent` starts working and the workaround can be dropped.

# alexknipfer.com (v2) — TanStack Start

Personal portfolio site for Alex Knipfer using TanStack Start.

## Stack

- React 19 + TanStack Start / TanStack Router (file-based routes in `src/routes`)
- Vite 8, Nitro (Vercel preset auto-detected on Vercel)
- Tailwind CSS v4 (CSS-first config in `src/styles.css`, class-based dark mode)
- Biome (lint + format), pnpm (Vitest is configured but the project keeps no unit tests)
- `vite-plugin-svgr` (SVG → React via `?react`), `@fontsource/monaspace-neon` (body) +
  `@fontsource/monaspace-krypton` (headings), `@vercel/analytics`, `clsx`

## Scripts

`pnpm dev` (port 3000) · `pnpm build` · `pnpm start` (runs `.output/server/index.mjs`) ·
`pnpm preview` · `pnpm test` · `pnpm typecheck` · `pnpm check` / `lint` / `format` ·
`pnpm generate-routes`

## Structure

```
src/
  routes/
    __root.tsx           document shell, head (favicons/meta), ThemeProvider, Nav, Footer, Analytics
    index.tsx            /  single page: hero, GitHub stats ticker, GitHub repos, experience
    timeline.tsx         301 redirect to / (page removed)
    experience.tsx       301 redirect to / (content moved to the home page)
    sitemap[.]xml.ts     GET /sitemap.xml (single URL)
  components/
    GitHubActivity/      stats ticker + active repo rows (loader promise + `<Await>`)
    NowPlaying/          footer "currently playing" widget
    ExperienceRow.tsx     static row for jobs/education
  lib/
    experience.ts        job + education data rendered on the home page
    github/              GitHub API client (github.server.ts), server fn, pure transforms
    theme.tsx            next-themes replacement
    seo.ts, site.ts      metadata helper, SITE_URL + in-page nav anchors
    useDisclosure.ts
    middleware.ts        server fn middleware (spotifyClientMiddleware, githubClientMiddleware)
    spotify-auth.server.ts  refresh-token → access-token exchange
    spotify/             Spotify API client (spotify.server.ts), server fns (spotify.functions.ts)
  env/env.server.ts      validated server env (`env`, @t3-oss/env-core + zod)
  types/                 Spotify + GitHub API types
  assets/icons/          SVGs imported as components: `import X from "#/assets/icons/x.svg?react"`
public/static/           favicons + images (same URLs as legacy)
```

Imports use `#/*` → `src/*` (package.json `imports`).

## Data fetching

Fetch in a route loader and render the promise with `<Await>`. Never fetch manually in
`useEffect` (no `useEffect` + `useState` loading/error plumbing, no hand-rolled focus/refetch
listeners).

- Server logic lives in a `createServerFn` (`src/lib/**/*.functions.ts`); a loader calls it and
  returns the promise as a value (`loader: () => ({ data: getThing() })`). Not awaiting it
  means the shell flushes first and the value streams into the HTML. Returning the promise
  directly from the loader would block the render instead.
- Components receive the promise as a prop and render
  `<Await promise={data} fallback={<Pending />}>{(data) => …}</Await>`. `Await` wraps its
  children in its own `Suspense` boundary (React 19 `use()`), so no outer `Suspense` is needed.
  A rejection throws to the nearest error boundary — `src/components/ErrorBoundary.tsx` — which
  is why each widget is wrapped in one: a failed fetch degrades that section, not the route.
- Spotify and GitHub both follow this shape. Spotify server fns get an authorized client via
  `.middleware([spotifyClientMiddleware])` and use `context.spotifyClient`; add new Spotify
  endpoints as methods on `createSpotifyApiClient()`. The root route loader fetches now-playing
  for the footer (a failing fetch is caught to `null`, which renders "Not currently playing").
- GitHub uses `githubClientMiddleware` → `context.githubClient`, backed by
  `src/lib/github/github.server.ts` (REST for repos/user, GraphQL for contributions, 15-minute
  module cache, `Promise.allSettled` so a GraphQL failure only drops the contribution stats).
  Filtering/formatting lives in `src/lib/github/transform.ts`. The home route loader starts the
  read and both consumers (`GitHubStatsTicker`, `ActiveRepos`) receive the same promise, so one
  fetch serves both. Because the rows are server-rendered, `formatRelativeTime` reads both the
  server and browser clocks, so its elements carry `suppressHydrationWarning`.
- Loader data is route state: it is fetched once per loader run, not cached across navigations.
  If a second consumer needs it outside the route tree, pass the promise down or move the
  loader up — there is no external cache.
- Server functions are the only privileged path; their outputs are serialized into the SSR
  payload, so keep secrets out of return values.

## Environment variables

Server-only (never prefix with `VITE_`), declared and validated in `src/env/env.server.ts`;
import `env` from `#/env/env.server` instead of reading `process.env` directly:

| Var                     | Purpose                                         |
| ----------------------- | ----------------------------------------------- |
| `SPOTIFY_CLIENT_ID`     | Spotify app client id                           |
| `SPOTIFY_CLIENT_SECRET` | Spotify app client secret                       |
| `SPOTIFY_REFRESH_TOKEN` | Refresh token for the "currently playing" scope |
| `GITHUB_TOKEN`          | Fine-grained PAT, public repos read-only        |

Every variable is optional at boot. Without the Spotify trio the footer shows "Not currently
playing". Without `GITHUB_TOKEN` the GitHub section still renders via unauthenticated requests
(60/hour per IP — fine locally, unreliable on Vercel's shared egress) and the contributions stat
is omitted; if GitHub fails, the section shows a profile link fallback. Tokens must never be
`VITE_`-prefixed or imported into client components.
Legacy CI also defined
`NEXT_PUBLIC_GOOGLE_ANALYTICS`, but no code used it — dropped.

## Deployment

- Vercel: `vercel.json` sets `"framework": "tanstack-start"`; Nitro builds to `.output`.
  Set the Spotify and GitHub env vars in the Vercel project.
- Other Node hosts: `pnpm build && pnpm start`.
- Vercel Analytics via `<Analytics />` from `@vercel/analytics/react` and Web Vitals via
  `<SpeedInsights />` from `@vercel/speed-insights/react`, both in the root shell. Both
  self-inject their scripts; no `_vercel/*` route is needed.

## Design system (single page, editorial layout inspired by stripe.dev)

- Monospace type, warm paper palette, accent `primary` = `#F8BA74`. Semantic tokens in
  `src/styles.css` (`surface`, `surface-muted`, `surface-elevated`, `fg`, `fg-muted`,
  `fg-dimmed`, `fg-highlighted`, `line`, `line-accented`) swap values under `.dark`; use them
  instead of raw gray/zinc classes.
- Layout: one scrolling page in a `max-w-4xl` column with side borders (`sm:border-x`) in
  `__root.tsx`. Sections are separated by hairlines and anchored (`#github`, `#experience`) with
  `scroll-mt-28`.
- Hero: `.text-label` eyebrow, oversized `clamp()` display headline in Monaspace Krypton,
  portrait, then a two-line intro. `.text-label` is the small-caps label utility used for
  eyebrows, section indices, ticker items and meta rows.
- `SectionHeader` renders `index ── title ────── action` with a hairline rule.
- The GitHub section is hairline-separated rows: name, one-line description, plus a small-caps
  language / last-push / live-link column. No screenshots or cards.
- `Marquee` is only used for the GitHub stats ticker: 2 copies, pauses on hover, static under
  `prefers-reduced-motion`. Copies are `min-w-max` so items pack instead of spreading, and the
  strip is edge-masked with a `mask-image` gradient.
- Nav: fixed floating pill (`max-w-xl`) that morphs into a full-width blurred bar after 20px of
  scroll; separate mobile bar with collapsing, staggered menu. Links are in-page anchors from
  `src/lib/site.ts`.
- Animations are CSS-only (`.link-animation` underline, ticker, 1px card lift); all disabled
  under `prefers-reduced-motion`.
- `<meta name="darkreader-lock">` in `__root.tsx` stops Dark Reader from re-coloring the site's
  own themes.
