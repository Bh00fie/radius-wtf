"use client";

interface DebugPanelProps {
  practiceMode: boolean;
  onNewPuzzle: () => void;
  onExit: () => void;
}

/** Only rendered when NEXT_PUBLIC_DEBUG_MODE=true — see src/lib/constants.ts. */
export function DebugPanel({ practiceMode, onNewPuzzle, onExit }: DebugPanelProps) {
  return (
    <p className="debug">
      Debug mode. Practice never touches your streak.{" "}
      <button type="button" onClick={onNewPuzzle}>
        New practice puzzle
      </button>
      {practiceMode && (
        <button type="button" onClick={onExit}>
          Back to today
        </button>
      )}
    </p>
  );
}
