import type { RefObject } from "react";
import { scoreBand, scoreGuess } from "@/lib/game";
import { MAX_GUESSES } from "@/lib/constants";

interface TriesProps {
  guesses: number[];
  radius: number | null;
  /** Leave out once the day is over: then there is nothing left to type in. */
  entry?: {
    value: string;
    inputRef: RefObject<HTMLInputElement | null>;
    onChange: (raw: string) => void;
    onSubmit: () => void;
  };
}

/** The arc round a guess is as long as the guess was close. */
function Closeness({ score }: { score: number }) {
  if (score === 0) return null;
  return (
    <svg className="try-arc" viewBox="0 0 100 100" aria-hidden>
      <circle cx={50} cy={50} r={46} pathLength={100} strokeDasharray={`${score} 100`} />
    </svg>
  );
}

function Mark({ guess, radius }: { guess: number; radius: number }) {
  const d =
    guess === radius ? "M3 9.5L8 14.5L17 4.5" : guess > radius ? "M10 3V16M4 10.5L10 16.5L16 10.5" : "M10 17V4M4 9.5L10 3.5L16 9.5";
  return (
    <svg className="try-mark" viewBox="0 0 20 20" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/** One disc per try. You type straight into the one whose turn it is. */
export function Tries({ guesses, radius, entry }: TriesProps) {
  return (
    <ol className="tries" aria-label="Your guesses">
      {Array.from({ length: MAX_GUESSES }, (_, i) => {
        const guess = guesses[i];

        if (guess !== undefined && radius !== null) {
          const score = scoreGuess(guess, radius);
          return (
            <li key={i} className={`try is-done${guess === radius ? " is-right" : ""}`}>
              <Closeness score={score} />
              <span className="try-number">{guess}</span>
              <Mark guess={guess} radius={radius} />
              <span className="sr-only">
                {guess === radius
                  ? "correct"
                  : `${scoreBand(score).says} The radius is ${guess > radius ? "lower" : "higher"}.`}
              </span>
            </li>
          );
        }

        if (entry && i === guesses.length) {
          return (
            <li key={i} className="try is-next">
              <input
                ref={entry.inputRef}
                // The page has its own number keys on touch screens, so the
                // phone's keyboard never comes up and covers the circle.
                inputMode="none"
                type="text"
                autoComplete="off"
                maxLength={4}
                placeholder="?"
                aria-label="Your guess, in units"
                value={entry.value}
                onChange={(e) => entry.onChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") entry.onSubmit();
                }}
              />
            </li>
          );
        }

        return <li key={i} className="try" aria-hidden />;
      })}
    </ol>
  );
}
