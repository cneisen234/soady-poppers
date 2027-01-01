"use client";

// The site's one form and its boxes. A page says what it asks and what's wrong with it; the rest is done here: what's
// wrong stands at its box, the first one gets the cursor, and it's sent once however often the button is pressed.

import { type ComponentProps, createContext, type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import type { Problems } from "@/lib/details";
import type { Refused } from "@/lib/refuse";
import { Button, RoundButton, TextButton } from "./Button";
import { Note } from "./Board";
import Icon from "./Icon";
import { RecaptchaNote } from "./RecaptchaNote";

const Wrong = createContext<Problems>({});

/** `problems`: what's wrong now, by box. `send`: what to say when it didn't go through, nothing when it did. */
export function useForm(problems: Problems, send: () => Promise<Refused | undefined>) {
  const [tried, setTried] = useState(0);
  const [sending, setSending] = useState(false);
  const [refused, setRefused] = useState<Refused>();
  const busy = useRef(false);

  async function submit() {
    if (busy.current) return;
    setRefused(undefined);
    setTried((n) => n + 1);
    if (Object.keys(problems).length) return;
    busy.current = true;
    setSending(true);
    try {
      const answer = await send();
      setRefused(answer);
      setTried((n) => (answer ? n + 1 : 0));
    } catch (err) {
      console.error("[form] sending failed:", err);
      setRefused({ ok: false, message: "Something went wrong. Please try again." });
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  return { submit, sending, tried, message: refused?.message, refresh: refused?.refresh, wrong: tried ? { ...refused?.problems, ...problems } : {} };
}

/** Its button costs money, so only a press on the button sends it, never Enter in a box. */
export function Form({ form, children, className }: { form: ReturnType<typeof useForm>; children: ReactNode; className: string }) {
  const ref = useRef<HTMLFormElement>(null);
  const { tried } = form;
  useEffect(() => {
    if (tried) ref.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-wrong]')?.focus();
  }, [tried]);
  return (
    <form
      ref={ref}
      noValidate
      className={className}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        void form.submit();
      }}
    >
      <Wrong value={form.wrong}>{children}</Wrong>
    </form>
  );
}

/** Beside what only a fresh page can fix. What's typed is still there after it (use-kept.ts). */
export const RefreshButton = () => (
  <TextButton look="underlined" onClick={() => window.location.reload()}>
    Refresh the page
  </TextButton>
);

/** The button that sends it, and under it what's to know, so nothing moves the button. */
export function FormFoot({ form, sending, ready, children, note }: { form: ReturnType<typeof useForm>; sending: string; ready: boolean; children: ReactNode; note: string }) {
  return (
    <div className="mt-5">
      <Button type="submit" aria-disabled={form.sending || !ready} wide>
        {form.sending ? sending : children}
      </Button>
      <div role="alert">
        {form.message && (
          <div className="mt-4">
            <Note look="pink">
              {form.message} {form.refresh && <RefreshButton />}
            </Note>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-stone">{note}</p>
      <p className="mt-2 text-center text-xs text-stone">
        <RecaptchaNote />
      </p>
    </div>
  );
}

/** What's wrong with something that isn't a box (pickup or delivery): said there, and it takes the cursor. */
export function Problem({ of }: { of: string }) {
  const words = useContext(Wrong)[of];
  return words ? (
    <p data-wrong tabIndex={-1} role="alert" className="problem mb-6">
      {words}
    </p>
  ) : null;
}

type Given = { label: string; name: string; value: string; onChange: (value: string) => void; required?: boolean; optional?: boolean; /** What's already known about it, without sending it. */ good?: string; bad?: string };
type BoxProps<Tag extends "input" | "select" | "textarea"> = Given & Omit<ComponentProps<Tag>, keyof Given | "className" | "type" | "id">;

function useBox({ label, name, required, optional, good, bad }: Omit<Given, "value" | "onChange">) {
  const id = useId();
  const words = useContext(Wrong)[name] ?? bad;
  const says = words ?? good;
  return {
    box: { id, name, className: "box", "aria-required": required, "aria-invalid": words ? true : undefined, "aria-describedby": says ? `${id}-says` : undefined },
    around: (box: ReactNode) => (
      <div>
        <label htmlFor={id} className="mb-1.5 block font-display text-sm text-ash">
          {label}
          {required && <span aria-hidden="true"> *</span>}
          {optional && " (optional)"}
        </label>
        {box}
        {says && (
          <p id={`${id}-says`} role={words ? undefined : "status"} className={`mt-1.5 ${words ? "problem" : "text-sm text-teal-deep"}`}>
            {says}
          </p>
        )}
      </div>
    ),
  };
}

const KINDS = {
  text: {},
  email: { type: "email", inputMode: "email", autoCapitalize: "none", autoComplete: "email", spellCheck: false },
  phone: { type: "tel", inputMode: "tel", autoComplete: "tel" },
  code: { autoCapitalize: "characters", autoComplete: "off", spellCheck: false },
} as const satisfies Record<string, ComponentProps<"input">>;

export function TextBox({ kind = "text", label, name, value, onChange, required, optional, good, bad, ...rest }: BoxProps<"input"> & { kind?: keyof typeof KINDS }) {
  const { box, around } = useBox({ label, name, required, optional, good, bad });
  return around(<input {...KINDS[kind]} {...rest} {...box} value={value} onChange={(e) => onChange(e.target.value)} />);
}

export function LongBox({ label, name, value, onChange, required, optional, good, ...rest }: BoxProps<"textarea">) {
  const { box, around } = useBox({ label, name, required, optional, good });
  return around(<textarea {...rest} {...box} value={value} onChange={(e) => onChange(e.target.value)} />);
}

/** What stands at the right end of a box. */
const AtTheEnd = ({ children, color }: { children: ReactNode; color: string }) => <span className={`pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 ${color}`}>{children}</span>;

/** `none`: what it shows until something is chosen. */
export function ChoiceBox({ options, none, label, name, value, onChange, required, optional, good, ...rest }: BoxProps<"select"> & { options: string[]; none: string }) {
  const { box, around } = useBox({ label, name, required, optional, good });
  return around(
    <div className="relative">
      <select {...rest} {...box} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{none}</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <AtTheEnd color="text-magenta">
        <Icon name="down" size={13} />
      </AtTheEnd>
    </div>,
  );
}

/** Something that's always the same here, shown among the boxes. */
export function FixedBox({ label, value }: { label: string; value: string }) {
  const { box, around } = useBox({ label, name: "fixed" });
  return around(
    <div className="relative">
      <input {...box} name={undefined} disabled value={value} />
      <AtTheEnd color="text-stone">
        <Icon name="lock" size={13} />
      </AtTheEnd>
    </div>,
  );
}

/** Narrows a list down at once, so it has no label beside it. `none`: shown when nothing is chosen, for one that only jumps. */
export function FilterBox<Value extends string>({ label, value, options, none, onChange }: { label: string; value: Value | ""; options: { value: Value; label: string }[]; none?: string; onChange: (value: Value) => void }) {
  return (
    <div className="relative flex-1">
      <select aria-label={label} className="filter" value={value} onChange={(e) => onChange(e.target.value as Value)}>
        {none && (
          <option value="" disabled>
            {none}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <AtTheEnd color="text-magenta">
        <Icon name="down" size={13} />
      </AtTheEnd>
    </div>
  );
}

export function SearchBox({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative flex-1">
      <span aria-hidden="true" className="absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-stone">
        🔍
      </span>
      <input type="search" aria-label={label} placeholder={`${label}…`} className="filter" value={value} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <span className="absolute top-1/2 right-3 grid -translate-y-1/2">
          <RoundButton look="clear" label="Clear search" onClick={() => onChange("")}>
            ✕
          </RoundButton>
        </span>
      )}
    </div>
  );
}
