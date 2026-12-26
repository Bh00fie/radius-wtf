import { applyDailyResult, createInitialStats, toTenth } from "./game";
import type { DailyResult, PlayerStats } from "./types";

const STORAGE_KEY = "radius-wtf:stats:v2";

/**
 * Until 26 December 2026 the bar counted as 20 units, so saved radii ran from
 * 15 to 85. The bar is now 1 unit and they run from 0.8 to 4.3, which makes an
 * old result easy to tell. Converting it keeps past days and streaks intact.
 */
const OLD_BAR = 20;

export function inUnits(result: DailyResult): DailyResult {
  if (result.radius < 10) return result;
  return {
    ...result,
    radius: toTenth(result.radius / OLD_BAR),
    guesses: result.guesses.map((g) => toTenth(g / OLD_BAR)),
  };
}

/**
 * Persistence boundary for player stats. Today this is backed by localStorage
 * only (no login). A future SupabaseAdapter can implement this same interface
 * once accounts exist, selected by a factory based on auth state — game logic
 * in lib/game.ts never needs to change.
 */
export interface StatsStorage {
  getStats(): PlayerStats;
  hasPlayedToday(dateStr: string): boolean;
  saveDailyResult(result: DailyResult): PlayerStats;
}

export class LocalStorageAdapter implements StatsStorage {
  getStats(): PlayerStats {
    if (typeof window === "undefined") return createInitialStats();
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStats();
    try {
      const parsed = JSON.parse(raw) as PlayerStats;
      if (parsed.version !== 2) return createInitialStats();
      return {
        ...parsed,
        history: Object.fromEntries(
          Object.entries(parsed.history).map(([date, result]) => [date, inUnits(result)]),
        ),
      };
    } catch {
      return createInitialStats();
    }
  }

  hasPlayedToday(dateStr: string): boolean {
    return Boolean(this.getStats().history[dateStr]);
  }

  saveDailyResult(result: DailyResult): PlayerStats {
    const next = applyDailyResult(this.getStats(), result);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
    return next;
  }
}

export function getStorageAdapter(): StatsStorage {
  return new LocalStorageAdapter();
}
