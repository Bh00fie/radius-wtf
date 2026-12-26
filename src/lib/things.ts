/**
 * The round things. Each day's circle is one of these, and the whole page takes
 * its two colours. The drawings are in components/ThingArt.tsx.
 *
 * The thing depends only on the day number, never on the radius, so it gives
 * nothing away. The list is ordered so that neighbouring days look different.
 */
export interface Thing {
  id: string;
  /** Finishes "Guess the radius of this ...". */
  name: string;
  /** The page. */
  bg: string;
  /** Everything on the page: text, buttons, the ruler. At least 4.5:1 on bg. */
  ink: string;
}

export const THINGS = [
  { id: "record", name: "vinyl record", bg: "#ff6f9c", ink: "#1f1022" },
  { id: "orange", name: "slice of orange", bg: "#b5eed9", ink: "#0e3b33" },
  { id: "planet", name: "gas giant", bg: "#0e3a47", ink: "#ffe6bf" },
  { id: "cookie", name: "cookie", bg: "#8ed2f5", ink: "#1d2440" },
  { id: "cymbal", name: "cymbal", bg: "#cc2236", ink: "#fff0d2" },
  { id: "wheel", name: "bicycle wheel", bg: "#ffc928", ink: "#17130c" },
  { id: "donut", name: "doughnut", bg: "#5b2fd0", ink: "#ffe3f1" },
  { id: "melon", name: "watermelon", bg: "#ffc2cf", ink: "#143d25" },
  { id: "pizza", name: "pizza", bg: "#2346d8", ink: "#fff6dc" },
  { id: "button", name: "button", bg: "#ff7a3d", ink: "#1a1440" },
  { id: "stump", name: "tree stump", bg: "#c4e59a", ink: "#2c1c10" },
  { id: "moon", name: "moon", bg: "#2a1d63", ink: "#fff0c4" },
  { id: "porthole", name: "porthole", bg: "#cdbcff", ink: "#1d1450" },
  { id: "clock", name: "clock", bg: "#2cc08a", ink: "#05261c" },
] as const satisfies readonly Thing[];

export type ThingId = (typeof THINGS)[number]["id"];

/** Day numbers start at 1 on launch day and can be anything, so wrap both ways. */
export function thingForDay(dayIndex: number): (typeof THINGS)[number] {
  const n = THINGS.length;
  return THINGS[(((dayIndex - 1) % n) + n) % n];
}
