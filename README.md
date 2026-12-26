# radiusgame

A daily, no-login browser game in the spirit of [angle.wtf](https://angle.wtf/) and Wordle —
instead of guessing an angle or a word, you guess a circle's **radius**. The only reference is a bar
one unit long: how many times does it fit from the centre to the edge, to one decimal place? One circle a day, up to 4 numeric guesses
with higher/lower feedback, a Wordle-style `X/4` result, and a streak that only continues on
consecutive daily wins.

## How it differs

Daily guess-the-size games are a crowded shelf, and most of the ones this is closest to are about angles:
[angle.wtf](https://angle.wtf/) gives four guesses with an arrow and a warm-or-cold hint, and several others
follow the same pattern.

- **You measure, you don't recall.** An angle game gets easier once you know what 45° looks like. Here the only
  reference is the bar on the screen, and you work out how many times it fits.
- **It's a thing, not a diagram.** Each day is a different round object with its own two colours, so a day has
  something to remember it by.
- **The answer shows its working.** The bar is laid end to end across the thing, with your guesses drawn round it.
- **Nothing covers the puzzle on a phone.** The number keys are part of the page, so the keyboard never hides the circle.

What others do better: a hot-or-cold leaderboard, sharing a result, and unlimited practice. This has none of those.

## How it works

- Everything renders in a fixed SVG `viewBox`, so the bar and the circle are always in proportion
  whatever the screen. Radii and guesses are in units, where one unit is the bar (see
  `src/lib/constants.ts`). Until 26 December 2026 the bar counted as 20; `src/lib/storage.ts` converts
  results saved before then.
- Each day's puzzle (one circle) is generated deterministically from the player's local calendar
  date (`src/lib/game.ts`), so it rolls over to a new circle at each player's own midnight rather
  than a shared UTC midnight. Players on the same calendar date get the same radius; players in
  different timezones may be a day apart from each other.
- The true circle is visible the whole time — there's no drag-to-match overlay, since that made
  matching trivial by eye. You type a numeric radius guess; each guess shows a score band and a
  "too high"/"too low" direction cue. You win by guessing the exact radius within
  `MAX_GUESSES` (4) tries; running out of guesses reveals the answer.
- Progress/streaks persist in `localStorage` only — no accounts yet. `src/lib/storage.ts` defines a
  `StatsStorage` interface so a future Supabase-backed adapter can be swapped in without touching
  game logic, once accounts are added.

## Design

- Each day's circle is a round thing: a record, a doughnut, a planet and so on, fourteen in all, in
  a fixed order. The page takes that thing's two colours and nothing else.
  `src/lib/things.ts` has the list and the colours; `src/components/ThingArt.tsx` has the drawings.
- The thing is picked from the day number alone, never from the radius, so it gives nothing away.
- Every drawing is exactly 100 units in radius, because its edge is the circle being guessed. The
  thing rolls and spins but never changes size, and the ruler is drawn in the same `viewBox`.
- To add one, add an entry to `THINGS` and a drawing with the same `id`. Adding to the list changes
  which thing falls on which day, but not the radius.
- `src/lib/firstPaint.ts` puts the day's colours on the page before the first paint. The tests check
  that it agrees with the game, and that every pair of colours is easy to read.
- Touch screens get number keys on the page, so the phone's own keyboard never covers the circle.
- The typeface is Unbounded, cut down to one 25 KB file in `src/app/fonts/` (OFL). Nothing is fetched
  from Google Fonts, so the site builds offline.
- The look before this one (paper and ink, December 2026) is kept on the `old-look` branch.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.local.example` to `.env.local` and set `NEXT_PUBLIC_GA_MEASUREMENT_ID` to enable Google
Analytics locally (optional — the app runs fine without it).

### Debug/practice mode

Set `NEXT_PUBLIC_DEBUG_MODE=true` (requires a dev server restart, since `NEXT_PUBLIC_*` vars are
inlined at build time) to reveal a debug panel with a "New practice puzzle" button. It generates
unlimited random puzzles on demand — for testing gameplay/UI without waiting for the next calendar
day — without ever writing to real stats/history/streak in `localStorage`. Leave it unset (the
default) everywhere else, including Netlify's production env vars, so regular players never see it.

## Testing

```bash
npm test
```

Unit tests (`src/lib/game.test.ts`) cover the scoring formula and streak logic, including
consecutive-day, skipped-day, and same-day-replay cases. `src/lib/things.test.ts` covers the daily
thing and its colours.

## SEO

- `src/app/layout.tsx` sets title/description/keywords, Open Graph + Twitter card metadata, a
  canonical URL, and `WebApplication` JSON-LD structured data.
- `src/app/opengraph-image.png` is the social-preview image, with its description beside it in
  `opengraph-image.alt.txt`.
- `src/app/sitemap.ts` and `src/app/robots.ts` generate `/sitemap.xml` and `/robots.txt`.
- All of the above read `SITE_URL` from `src/lib/constants.ts`, which is
  `NEXT_PUBLIC_SITE_URL` if set, otherwise a placeholder. **Set `NEXT_PUBLIC_SITE_URL` in Netlify's
  environment variables to the real deployed URL** (or custom domain) so metadata/canonical/sitemap
  links point at the right place — see Deployment below.

To actually get indexed by Google (can't be automated — needs your Google account):

1. Go to [Google Search Console](https://search.google.com/search-console) and add the site as a
   property using your real domain (a "Domain" property covers `radiusgame.com` and all its
   subdomains/protocols; "URL prefix" works too if you'd rather verify just `https://radiusgame.com`).
2. Verify ownership — Search Console will offer an HTML meta tag or DNS TXT record option; a DNS
   TXT record on a custom domain is the least fragile if you have one.
3. Once verified, submit `https://<your-site>/sitemap.xml` under Sitemaps in the Search Console
   sidebar.
4. Optionally use "Request Indexing" on the URL Inspection tool to speed up the first crawl instead
   of waiting for Google to discover it on its own.

## Deployment

Deploys to [Netlify](https://www.netlify.com/) via `@netlify/plugin-nextjs` (see `netlify.toml`).
In the Netlify site's environment variables, set:

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — enables Google Analytics in production.
- `NEXT_PUBLIC_SITE_URL` — only needed if the domain differs from the default
  (`https://radiusgame.com`, hardcoded in `src/lib/constants.ts`); used for SEO metadata, the
  sitemap, and robots.txt.

Custom domain (`radiusgame.com`): in Netlify, go to **Domain management** → **Add a domain** and
enter it. Netlify shows either a set of DNS records to add at your registrar, or lets you delegate
to Netlify DNS instead — either way, follow its on-screen instructions, then wait for DNS
propagation and automatic SSL provisioning (usually minutes to a few hours). Once the domain
resolves to the Netlify site, set `NEXT_PUBLIC_SITE_URL=https://radiusgame.com` in Netlify's env
vars and redeploy.
