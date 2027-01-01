"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { Board } from "./Board";
import { Button, RoundButton } from "./Button";
import Title from "./Title";
import { useDialog } from "./use-dialog";

/** Over the page, which waits behind it. Shown as long as it's there. */
function Over({ title, onClose, sheet = false, children }: { title: string; onClose: () => void; sheet?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(true, onClose, ref);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={title} onClick={(e) => e.target === e.currentTarget && onClose()} className={`fixed inset-0 z-60 flex justify-center bg-(--behind) items-center ${sheet ? "lg:p-6" : "p-6"}`}>
      {children}
    </div>
  );
}

/** Something to know before going on. */
export function Notice({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  return (
    <Over title={id} onClose={onClose}>
      <Board className="w-full max-w-110 p-6">
        <div className="mb-2">
          <Title as="h2" look="window" id={id}>
            {title}
          </Title>
        </div>
        <div className="mb-5 text-ash">{children}</div>
        <div className="flex justify-end">
          <Button onClick={onClose}>Got it</Button>
        </div>
      </Board>
    </Over>
  );
}

/** The whole screen on a phone, in the middle on a computer, with a head and a foot that stay. `beside`: shown next to it, over it on a phone. `under`: where somebody is in it. `step`: what it asks now; the next one starts at its top, with the cursor on it. */
export function Sheet({ title, step, under, beside, foot, onClose, children }: { title: string; step: string; under: ReactNode; beside: ReactNode; foot: ReactNode; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const asks = useRef<HTMLDivElement>(null);
  const before = useRef(step);
  useEffect(() => {
    if (before.current === step) return;
    before.current = step;
    asks.current?.focus();
  }, [step]);
  return (
    <Over title={id} onClose={onClose} sheet>
      <Board className="grid size-full grid-rows-[13.5rem_minmax(0,1fr)] overflow-hidden lg:h-[min(46rem,94dvh)] lg:max-w-270 lg:grid-cols-[38%_1fr] lg:grid-rows-1">
        {beside}
        <div className="flex min-h-0 min-w-0 flex-col">
          <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-1 md:px-7 lg:pt-5">
            <Title as="h2" look="window" id={id}>
              {title}
            </Title>
            <RoundButton look="close" label="Close" onClick={onClose}>
              ×
            </RoundButton>
          </div>
          <div className="px-5 pb-2 md:px-7">{under}</div>
          <div key={step} ref={asks} role="group" aria-label={step} tabIndex={-1} className="relative flex-1 overflow-y-auto px-5 pt-2 pb-6 md:px-7">{children}</div>
          {foot && <div className="flex items-center gap-3 border-t border-border px-5 py-3 md:px-7">{foot}</div>}
        </div>
      </Board>
    </Over>
  );
}
