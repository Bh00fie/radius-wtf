"use client";

import { useEffect, useState } from "react";

function msUntilNextLocalMidnight(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

function format(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

/** Ticks down to the player's own midnight, when the next thing arrives. */
export function Countdown() {
  // Only ever mounted in the browser, after today's result is known.
  const [remaining, setRemaining] = useState(msUntilNextLocalMidnight);

  useEffect(() => {
    const id = setInterval(() => setRemaining(msUntilNextLocalMidnight()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <p className="countdown">
      Next round thing in <span>{format(remaining)}</span>
    </p>
  );
}
