import { afterEach, describe, expect, it, vi } from "vitest";
import { dayIndexFor, localDateString } from "./game";
import { FIRST_PAINT_SCRIPT } from "./firstPaint";
import { THINGS, thingForDay } from "./things";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("thingForDay", () => {
  it("starts on launch day and goes round the list", () => {
    expect(thingForDay(1)).toBe(THINGS[0]);
    expect(thingForDay(THINGS.length)).toBe(THINGS[THINGS.length - 1]);
    expect(thingForDay(THINGS.length + 1)).toBe(THINGS[0]);
  });

  it("copes with days before launch", () => {
    expect(thingForDay(0)).toBe(THINGS[THINGS.length - 1]);
    expect(thingForDay(-THINGS.length)).toBe(THINGS[THINGS.length - 1]);
  });
});

describe("the colours", () => {
  it.each(THINGS.map((t) => [t.id, t.bg, t.ink] as const))("%s is easy to read", (_, bg, ink) => {
    expect(contrast(bg, ink)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("the first-paint script", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each(["2026-08-01", "2026-12-26", "2027-03-28", "2027-10-31", "2028-02-29"])("agrees with the game on %s", (date) => {
    const [y, m, d] = date.split("-").map(Number);
    vi.useFakeTimers({ now: new Date(y, m - 1, d, 0, 30) });
    const set: Record<string, string> = {};
    vi.stubGlobal("document", {
      documentElement: { style: { setProperty: (k: string, v: string) => (set[k] = v) } },
      createElement: () => ({}),
      head: { appendChild: () => {} },
    });
    new Function(FIRST_PAINT_SCRIPT)();
    const thing = thingForDay(dayIndexFor(localDateString(new Date())));
    expect(set).toEqual({ "--bg": thing.bg, "--ink": thing.ink });
  });
});
