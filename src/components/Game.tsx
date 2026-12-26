"use client";

import { useEffect, useRef, useState } from "react";
import { useGamePuzzle } from "@/hooks/useGamePuzzle";
import { scoreBand, scoreGuess } from "@/lib/game";
import { DEBUG_MODE, GUESS_MAX, GUESS_MIN, MAX_GUESSES } from "@/lib/constants";
import { thingForDay } from "@/lib/things";
import { Countdown } from "./Countdown";
import { DebugPanel } from "./DebugPanel";
import { Keys } from "./Keys";
import { Shelf } from "./Shelf";
import { Stage } from "./Stage";
import { Tries } from "./Tries";

const RULES = "How many bars fit from the centre to the edge? One decimal place.";

export function Game() {
  const {
    puzzle,
    stats,
    guesses,
    gameOver,
    dailyResult,
    submitGuess,
    practiceMode,
    startPracticePuzzle,
    exitPracticeMode,
  } = useGamePuzzle();

  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Practice puzzles have no day, so pick their thing from the radius instead.
  const thing = puzzle && thingForDay(practiceMode ? Math.round(puzzle.radius * 10) : puzzle.dayIndex);

  // The script in layout.tsx has already done this for today, before the first
  // paint. This keeps it right in practice mode.
  useEffect(() => {
    if (!thing) return;
    document.documentElement.style.setProperty("--bg", thing.bg);
    document.documentElement.style.setProperty("--ink", thing.ink);
  }, [thing]);

  // With a real keyboard you can just start typing, wherever you clicked last.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9.,]$/.test(e.key) || e.key === "Backspace") inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const change = (raw: string) => {
    const [whole, ...rest] = raw.replace(/,/g, ".").replace(/[^\d.]/g, "").split(".");
    const units = whole.replace(/^0+(?=\d)/, "").slice(0, 2);
    setValue(rest.length ? `${units || "0"}.${rest.join("").slice(0, 1)}` : units);
  };

  const canSubmit = puzzle !== null && value !== "" && Number(value) >= GUESS_MIN && Number(value) <= GUESS_MAX;
  const submit = () => {
    if (!canSubmit) return;
    submitGuess(Number(value));
    setValue("");
  };

  const last = guesses[guesses.length - 1];
  let headline = "";
  let detail = "";
  if (puzzle && thing) {
    if (gameOver && dailyResult) {
      const tries = dailyResult.guesses.length;
      headline = dailyResult.won
        ? `It was ${dailyResult.radius}. You got it ${tries === 1 ? "first try" : `in ${tries}`}.`
        : `It was ${dailyResult.radius}.`;
      detail = dailyResult.guesses.some((g) => g !== dailyResult.radius)
        ? "The dashed rings are your guesses."
        : "Not a single wrong guess.";
    } else if (last !== undefined) {
      const left = MAX_GUESSES - guesses.length;
      headline = `${last}? ${scoreBand(scoreGuess(last, puzzle.radius)).says} Go ${last > puzzle.radius ? "lower" : "higher"}.`;
      detail = `${left === 1 ? "Last try." : `${left} tries left.`} ${RULES}`;
    } else {
      headline = `Guess the radius of this ${thing.name}.`;
      detail = `You get ${MAX_GUESSES} tries. ${RULES}`;
    }
  }

  return (
    <main className={`game${gameOver ? " is-over" : ""}`}>
      <header className="top">
        <h1>radiusgame</h1>
        {puzzle && stats && (
          <p>
            <span>{practiceMode ? "Practice" : `Day ${puzzle.dayIndex}`}</span>
            {stats.currentStreak > 0 && (
              <span title={`Best ${stats.maxStreak}`}>Streak {stats.currentStreak}</span>
            )}
          </p>
        )}
      </header>

      <div className="stage-box">
        {puzzle && thing && (
          <Stage key={puzzle.date} thing={thing} radius={puzzle.radius} guesses={guesses} revealed={gameOver} />
        )}
      </div>

      <div className="ask" aria-live="polite">
        <h2>{headline}</h2>
        <p>{detail}</p>
      </div>

      <div className="play">
        <Tries
          guesses={guesses}
          radius={puzzle?.radius ?? null}
          entry={gameOver ? undefined : { value, inputRef, onChange: change, onSubmit: submit }}
        />

        {gameOver && stats && puzzle ? (
          !practiceMode && (
            <div className="after">
              <Shelf stats={stats} today={puzzle.date} />
              <Countdown />
            </div>
          )
        ) : (
          <Keys value={value} canSubmit={canSubmit} onChange={change} onSubmit={submit} />
        )}

        {DEBUG_MODE && (
          <DebugPanel practiceMode={practiceMode} onNewPuzzle={startPracticePuzzle} onExit={exitPracticeMode} />
        )}
      </div>
    </main>
  );
}
