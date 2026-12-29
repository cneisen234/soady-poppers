import { useSyncExternalStore } from "react";
import { MINUTE } from "@/lib/dates";

function everyMinute(changed: () => void) {
  const timer = setInterval(changed, MINUTE);
  return () => clearInterval(timer);
}

/** The time, to the minute. Null until the page runs in the browser, so what the server drew is the same there. */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(
    everyMinute,
    () => Math.floor(Date.now() / MINUTE),
    () => null,
  );
  return minute === null ? null : new Date(minute * MINUTE);
}
