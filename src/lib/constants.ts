/** One circle per day; this many numeric guesses at it before the day is over. */
export const MAX_GUESSES = 4;

/**
 * Only true when NEXT_PUBLIC_DEBUG_MODE=true is set at build time — never set
 * in production. Reveals a practice-mode panel for generating unlimited
 * throwaway puzzles without touching real daily stats/streak.
 */
export const DEBUG_MODE = process.env.NEXT_PUBLIC_DEBUG_MODE === "true";

/**
 * Canonical production URL, used for metadata/sitemap/robots. Override with
 * NEXT_PUBLIC_SITE_URL in Netlify's env vars if a custom domain replaces this
 * default later.
 */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://radiusgame.com";

/**
 * Radii and guesses are counted in units, to one decimal place: "how many times
 * does the bar fit from the centre to the edge?"
 */
export const RADIUS_MIN = 0.75;
export const RADIUS_MAX = 4.25;

/**
 * Bounds for the guess input itself: deliberately wider than
 * RADIUS_MIN/RADIUS_MAX so the input doesn't leak the true answer range to
 * anyone trying it out.
 */
export const GUESS_MIN = 0.1;
export const GUESS_MAX = 99.9;

/** The stage's fixed SVG viewBox is a square of this size. */
export const VIEWBOX_SIZE = 200;

/** How long one unit (the bar shown every round) is in that viewBox. */
export const UNIT = 20;

/** A guess this far off (as a fraction of the true radius) scores 0. */
export const MAX_PERCENT_ERROR = 0.5;

/** Launch date used to compute the daily puzzle number, Wordle-style. */
export const LAUNCH_DATE = "2026-08-01";

export interface ScoreBand {
  label: string;
  /** What the game says out loud after a guess in this band. */
  says: string;
  min: number;
}

export const SCORE_BANDS: ScoreBand[] = [
  { label: "Perfect", says: "So close.", min: 90 },
  { label: "Great", says: "Close.", min: 70 },
  { label: "Good", says: "Not far.", min: 45 },
  { label: "Off", says: "Far off.", min: 20 },
  { label: "Way Off", says: "Miles off.", min: 0 },
];
