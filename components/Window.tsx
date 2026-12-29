"use client";

import { type ReactNode, useId, useRef } from "react";
import { Button, RoundButton } from "./Button";
import { cardLook } from "./Card";
import Title from "./Title";
import { useDialog } from "./use-dialog";

/** Over the page, which waits behind it. Shown as long as it's there. */
function Over({ title, onClose, sheet = false, children }: { title: string; onClose: () => void; sheet?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(true, onClose, ref);
  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={title} onClick={(e) => e.target === e.currentTarget && onClose()} className={`fixed inset-0 z-60 flex justify-center bg-(--behind) ${sheet ? "items-end sm:items-center" : "items-center p-6"}`}>
      {children}
    </div>
  );
}

/** Something to know before going on. */
export function Notice({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const id = useId();
  return (
    <Over title={id} onClose={onClose}>
      <div className={`${cardLook({})} w-full max-w-110 p-6`}>
        <div className="mb-2">
          <Title as="h2" look="window" id={id}>
            {title}
          </Title>
        </div>
        <div className="mb-5 text-ash">{children}</div>
        <div className="flex justify-end">
          <Button onClick={onClose}>Got it</Button>
        </div>
      </div>
    </Over>
  );
}

/** Up from the bottom on a phone, in the middle on a computer, with a head and a foot that stay. */
export function Sheet({ title, under, foot, onClose, children }: { title: string; under: string; foot: ReactNode; onClose: () => void; children: ReactNode }) {
  const id = useId();
  return (
    <Over title={id} onClose={onClose} sheet>
      <div className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border-2 border-charcoal bg-cream sm:max-w-lg sm:rounded-3xl">
        <div className="flex items-center justify-between border-b-2 border-charcoal bg-paper px-5 py-3.5">
          <div>
            <Title as="h2" look="part" id={id}>
              {title}
            </Title>
            <p className="text-xs text-stone" aria-live="polite">
              {under}
            </p>
          </div>
          <RoundButton look="close" label="Close" onClick={onClose}>
            ×
          </RoundButton>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {foot && <div className="flex items-center gap-3 border-t-2 border-charcoal bg-paper px-5 py-3.5">{foot}</div>}
      </div>
    </Over>
  );
}
