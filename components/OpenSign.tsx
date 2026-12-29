"use client";

import { openState, type WeekHours } from "@/lib/dates";
import Sparkle from "./Sparkle";
import { useNow } from "./use-now";

const LOOKS = {
  hello: { word: "HELLO", greeting: "Come see us", sign: "", big: "text-teal-deep", small: "text-stone" },
  open: { word: "OPEN", greeting: "", sign: "sign-open", big: "text-pine", small: "text-teal-deep" },
  closed: { word: "CLOSED", greeting: "", sign: "", big: "text-magenta", small: "text-rose-ink" },
};

/** The sign on the door, turned by the shop's hours. It only says hello while they aren't known. */
export default function OpenSign({ hours }: { hours: WeekHours }) {
  const now = useNow();
  const state = now && openState(now, hours);
  const look = LOOKS[!state ? "hello" : state.open ? "open" : "closed"];
  return (
    <div className="select-none" aria-live="polite">
      <div aria-hidden="true" className="flex flex-col items-center">
        <span className="size-3 rounded-full border-2 border-charcoal bg-paper" />
        <span className="h-4 w-0.5 bg-charcoal" />
      </div>
      <div className={`sign ${look.sign} relative px-6 py-3.5 text-center`}>
        <Sparkle className="-top-2 -left-2 text-sm text-lemon-deep" />
        <Sparkle className="-right-1 -bottom-2 text-xs text-pink" />
        <p className={`font-display text-2xl leading-none font-semibold tracking-[0.06em] md:text-3xl ${look.big}`}>{look.word}</p>
        <p className={`mt-1 font-script text-lg leading-none md:text-xl ${look.small}`}>{state?.greeting ?? look.greeting}</p>
        {state?.until && <p className="mt-1.5 text-[0.72rem] font-semibold tracking-wide text-stone uppercase">{state.until}</p>}
      </div>
    </div>
  );
}
