import { describe, expect, it } from "vitest";
import { inUnits } from "./storage";

describe("inUnits", () => {
  it("converts results saved when the bar was 20 units", () => {
    expect(inUnits({ date: "2026-12-25", radius: 82, guesses: [70, 90, 82], won: true })).toEqual({
      date: "2026-12-25",
      radius: 4.1,
      guesses: [3.5, 4.5, 4.1],
      won: true,
    });
  });

  it("covers the smallest old radius", () => {
    expect(inUnits({ date: "2026-10-01", radius: 15, guesses: [15], won: true }).radius).toBe(0.8);
  });

  it("leaves results in units alone", () => {
    const result = { date: "2026-12-27", radius: 3.3, guesses: [2, 40, 3.3], won: true };
    expect(inUnits(result)).toBe(result);
  });
});
