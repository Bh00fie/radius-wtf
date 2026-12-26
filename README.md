# radiusgame

A daily, no-login browser game in the spirit of [angle.wtf](https://angle.wtf/) and Wordle, where you
guess a circle's **radius**. The only reference is a bar one unit long: how many times does it fit
from the centre to the edge, to one decimal place? Each day's circle is a different round thing, and
the answer is shown by laying the bar across it.

One circle a day, up to 4 guesses with "higher" or "lower" feedback, and a streak that only continues
on consecutive daily wins.

## How it differs

Daily guess-the-size games are a crowded shelf, and most of the ones closest to this are about
angles: [angle.wtf](https://angle.wtf/) gives four guesses with an arrow and a warm-or-cold hint, and
several others follow the same pattern.

- **You measure, you don't recall.** An angle game gets easier once you know what 45 degrees looks
  like. Here the only reference is the bar on the screen.
- **It's a thing, not a diagram.** Each day is a round object with its own two colours, so a day has
  something to remember it by.
- **The answer shows its working.** The bar is laid end to end from the centre to the edge, with your
  wrong guesses drawn as dashed rings.
- **Nothing covers the puzzle on a phone.** The number keys are part of the page, so the keyboard
  never hides the circle.

What others do better: a hot-or-cold leaderboard, sharing a result, and unlimited practice. This has
none of those.

## How it works

```mermaid
flowchart TB
  date["The player's local date"] --> game["game.ts<br/>day number and seeded radius"]
  game --> things["things.ts<br/>the day's thing and colours"]
  game --> stage["Stage<br/>SVG drawing and the 1-unit bar"]
  things --> stage
  stage --> guess["Up to 4 guesses<br/>higher or lower"]
  guess --> store[("localStorage<br/>history and streak")]
```

It is a Next.js, React and TypeScript app with no server-side game state.

| Path (under `src/`) | What is there |
| --- | --- |
| `lib/game.ts` | Daily puzzle, scoring, streaks |
| `lib/constants.ts` | Limits, units, launch date (day 1 is 1 August 2026), `SITE_URL` |
| `lib/storage.ts` | Saved stats |
| `lib/things.ts`, `components/ThingArt.tsx` | The fourteen things, their colours and drawings |
| `hooks/useGamePuzzle.ts` | Game state |
| `components/` | Stage, guess discs, number keys, seven-day shelf, countdown |

A day runs like this:

- Answers lie between 0.8 and 4.3 units. The input accepts 0.1 to 99.9, so it does not give the
  range away.
- You win by typing the exact radius. After each wrong guess the game says how close it was, draws an
  arc as long as the closeness (none when 50% or more off), and says higher or lower. Four misses reveal the answer.
- When the day is over, the page shows your last seven days to scale and counts down to the next one.

## Design decisions

| Decision | Why | Trade-off |
| --- | --- | --- |
| The radius is generated from the player's local date | No server, and a new circle at each player's own midnight | Players in different time zones may be a day apart |
| The true circle is always visible, with no drag-to-match overlay | Matching by eye was trivial with one | You have to type a number |
| Stage and bar share one fixed SVG `viewBox` | Their ratio is right on any screen | The thing can roll and spin but never change size |
| The thing depends on the day number, never the radius | It gives nothing away | Adding a thing changes which one falls on which day (not the radius) |
| Stats live in `localStorage`, behind a `StatsStorage` interface | No accounts needed. An account backend (Supabase is the idea) could replace it without touching game logic | Streaks do not follow you to another device |
| An inline script sets the day's colours before first paint | The server cannot know the player's date, and React would be too late | It repeats the day logic, so a test checks the two agree |
| On touch screens the page draws its own number keys | The phone keyboard would cover the circle | A keypad to maintain |
| Unbounded font, subset to one 25 KB file in `app/fonts/` (OFL) | Nothing is fetched from Google Fonts, so the site builds offline | New characters mean regenerating the file (see `app/layout.tsx`) |

Two more things to know:

- **Old saves.** Until 26 December 2026 the bar counted as 20 units. `lib/storage.ts` converts results
  saved before then, so past days and streaks survive.
- **Old look.** The previous paper-and-ink design (December 2026) is kept on the `old-look` branch.

**Adding a thing:** add an entry to `THINGS` in `lib/things.ts` and a drawing with the same `id` in
`ThingArt.tsx`. Every drawing must be exactly 100 units in radius, because its edge is the circle
being guessed. Text and page colours need a contrast of at least 4.5:1.

## Run it

Use Node 20 (`.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # Vitest
npm run lint
npm run build
```

The tests cover scoring, streaks (consecutive days, skipped days, same-day replay), the answer range,
the daily thing, colour contrast, the first-paint script and the conversion of old saves.

Copy `.env.local.example` to `.env.local` to set any of these. All are optional.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Turns on Google Analytics |
| `NEXT_PUBLIC_SITE_URL` | Overrides the default `https://radiusgame.com` in metadata, sitemap and robots.txt |
| `NEXT_PUBLIC_DEBUG_MODE` | `true` shows a "New practice puzzle" button |

**Debug mode** makes unlimited random puzzles for testing and never writes to stats, history or
streak. Restart the dev server after changing it, because `NEXT_PUBLIC_*` values are inlined at build
time. Never set it in production.

## Deployment

Netlify, using `@netlify/plugin-nextjs` (see `netlify.toml`). Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in
the site's environment variables for analytics. Set `NEXT_PUBLIC_SITE_URL` only if the domain is not
`https://radiusgame.com`, and redeploy.

For the custom domain: in Netlify, open **Domain management**, choose **Add a domain**, then either
add the DNS records it shows at your registrar or delegate to Netlify DNS. Wait for DNS and the SSL
certificate (usually minutes to a few hours).

## SEO

`app/layout.tsx` sets the title, description, keywords, canonical URL, Open Graph and Twitter cards
and `WebApplication` JSON-LD. The social image is `app/opengraph-image.png`, with its alt text in
`opengraph-image.alt.txt`. `app/sitemap.ts` and `app/robots.ts` generate `/sitemap.xml` and
`/robots.txt`.

Getting indexed by Google needs your own account:

1. In [Google Search Console](https://search.google.com/search-console), add the site as a property
   with your real domain. A "Domain" property covers all subdomains and protocols. "URL prefix" also
   works for `https://radiusgame.com` alone.
2. Verify ownership with the HTML meta tag or the DNS TXT record. TXT is the least fragile.
3. Submit `https://<your-site>/sitemap.xml` under Sitemaps.
4. Optionally use "Request Indexing" in URL Inspection to speed up the first crawl.
