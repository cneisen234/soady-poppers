"use client";

import { useState } from "react";
import { RoundButton } from "./Button";

const DIGITS_MOST = 3;

type Props = {
  count: number;
  /** What it counts, for screen readers. */
  name: string;
  /** Less, more, or typed; 0 only from the −. */
  onChange: (count: number) => void;
  /** There isn't another one. */
  full: boolean;
};

export default function Stepper({ count, name, onChange, full }: Props) {
  const [cleared, setCleared] = useState(false);
  const shown = cleared ? "" : String(count);
  return (
    <div className="stepper">
      <RoundButton look="step" label={`Remove one ${name}`} onClick={() => onChange(count - 1)}>
        −
      </RoundButton>
      <input
        className="stepper-count text-base sm:text-sm"
        style={{ width: `${shown.length}ch` }}
        inputMode="numeric"
        autoComplete="off"
        maxLength={DIGITS_MOST}
        aria-label={`How many ${name}`}
        value={shown}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const typed = Number(e.target.value.replace(/\D/g, ""));
          setCleared(!typed);
          if (typed) onChange(typed);
        }}
        onBlur={() => setCleared(false)}
      />
      <RoundButton look="step" label={`Add one ${name}`} disabled={full} onClick={() => onChange(count + 1)}>
        +
      </RoundButton>
    </div>
  );
}
