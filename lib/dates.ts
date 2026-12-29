// Every day and time on the site, always by the shop's own clock.

import { TIME_ZONE } from "@/lib/soady-poppers";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;

/** In hours of the day: 17.5 is 5:30 PM, and 24 a closing time of midnight. */
export type DayHours = { open: number; close: number } | null;
/** By day of the week; 0 is Sunday. */
export type WeekHours = Record<number, DayHours>;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "5 PM", "5:30 PM" */
function hourLabel(h: number): string {
  const minutes = Math.round((h % 1) * 60);
  return `${Math.floor(h) % 12 || 12}${minutes ? `:${String(minutes).padStart(2, "0")}` : ""} ${h % 24 >= 12 ? "PM" : "AM"}`;
}

/** "5pm", where there's little room. */
const shortHourLabel = (h: number) => hourLabel(h).replace(" ", "").toLowerCase();

function nowAtShop(now: Date): { day: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: DAYS.indexOf(get("weekday")), hour: Number(get("hour")) + Number(get("minute")) / 60 };
}

export const yearAtShop = (now: Date) => new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, year: "numeric" }).format(now);

const isWithin = (hours: DayHours, hour: number) => hours !== null && hour >= hours.open && hour < hours.close;

/** `greeting`: the sign's friendly line. `until`: "Open till 8pm", "Opens tomorrow 7am"; "" when no day has hours. */
export type OpenState = { open: boolean; greeting: string; until: string };

export function openState(now: Date, hours: WeekHours): OpenState {
  const { day, hour } = nowAtShop(now);
  const today = hours[day];
  if (today && isWithin(today, hour)) return { open: true, greeting: "Come on in!", until: `Open till ${shortHourLabel(today.close)}` };
  if (today && hour < today.open) return { open: false, greeting: "Opening soon", until: `Opens ${shortHourLabel(today.open)}` };
  for (let ahead = 1; ahead <= DAYS.length; ahead++) {
    const next = (day + ahead) % DAYS.length;
    const opens = hours[next]?.open;
    if (opens === undefined) continue;
    const when = ahead === 1 ? "tomorrow" : DAYS[next].slice(0, 3);
    return { open: false, greeting: ahead === 1 ? "See you tomorrow" : "See you soon", until: `Opens ${when} ${shortHourLabel(opens)}` };
  }
  return { open: false, greeting: "See you soon", until: "" };
}

/** `today`: "10 AM–2 PM", or null on a day without delivery. */
export type DeliveryState = { open: boolean; today: string | null };

/** The driver has hours of their own, and the shop has to be open too. */
export function deliveryState(now: Date, shop: { hours: WeekHours; deliveryEnabled: boolean; deliveryHours: WeekHours }): DeliveryState {
  const { day, hour } = nowAtShop(now);
  const today = shop.deliveryEnabled ? shop.deliveryHours[day] : null;
  if (!today) return { open: false, today: null };
  return { open: isWithin(today, hour) && isWithin(shop.hours[day], hour), today: `${hourLabel(today.open)}–${hourLabel(today.close)}` };
}

/** Monday first. */
export function weekRows(hours: WeekHours): { day: string; hours: string | null }[] {
  return [1, 2, 3, 4, 5, 6, 0].map((d) => ({ day: DAYS[d], hours: hours[d] ? `${hourLabel(hours[d].open)} – ${hourLabel(hours[d].close)}` : null }));
}
