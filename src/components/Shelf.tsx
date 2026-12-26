import { dayIndexFor, previousDateString } from "@/lib/game";
import { RADIUS_MAX, UNIT } from "@/lib/constants";
import { thingForDay } from "@/lib/things";
import type { PlayerStats } from "@/lib/types";
import { ThingArt } from "./ThingArt";

const DAYS = 7;
/** Room for the biggest thing there is, rounded up. */
const HALF = Math.ceil(RADIUS_MAX * UNIT) + 1;

/** The last week's things side by side, at the sizes they really were. */
export function Shelf({ stats, today }: { stats: PlayerStats; today: string }) {
  const dates = [today];
  while (dates.length < DAYS) dates.unshift(previousDateString(dates[0]));

  return (
    <div className="shelf">
      <p>Your last seven days, to scale, and the tries you took</p>
      <ol>
        {dates.map((date) => {
          const result = stats.history[date];
          const thing = thingForDay(dayIndexFor(date));
          const day = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
            weekday: "long",
            timeZone: "UTC",
          });
          const told = !result
            ? `${day}: not played`
            : `${day}: ${thing.name}, ${result.radius} units, ${
                result.won ? `got it in ${result.guesses.length}` : "missed"
              }`;
          return (
            <li key={date} title={told} className={result && !result.won ? "is-missed" : undefined}>
              <span className="sr-only">{told}</span>
              <svg viewBox={`${-HALF} ${-HALF} ${HALF * 2} ${HALF * 2}`} aria-hidden>
                {result ? (
                  <g transform={`scale(${(result.radius * UNIT) / 100})`}>
                    <ThingArt id={thing.id} />
                  </g>
                ) : (
                  <circle r={9} fill="var(--ink)" opacity={0.35} />
                )}
              </svg>
              <span aria-hidden>{result ? (result.won ? result.guesses.length : "x") : ""}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
