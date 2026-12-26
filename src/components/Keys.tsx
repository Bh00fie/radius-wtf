const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

interface KeysProps {
  value: string;
  canSubmit: boolean;
  onChange: (raw: string) => void;
  onSubmit: () => void;
}

/** Number keys for touch screens (hidden with a mouse), and the Guess button. */
export function Keys({ value, canSubmit, onChange, onSubmit }: KeysProps) {
  return (
    <div className="keys">
      {DIGITS.map((d) => (
        <button key={d} type="button" className="key" onClick={() => onChange(value + d)}>
          {d}
        </button>
      ))}
      <button
        type="button"
        className="key key-back"
        aria-label="Delete the last number"
        disabled={value === ""}
        onClick={() => onChange(value.slice(0, -1))}
      >
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M8.5 5H21V19H8.5L2.5 12ZM12 9.3L17 14.7M17 9.3L12 14.7" />
        </svg>
      </button>
      <button type="button" className="guess" disabled={!canSubmit} onClick={onSubmit}>
        Guess
      </button>
    </div>
  );
}
