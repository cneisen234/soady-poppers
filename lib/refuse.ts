import type { Problems } from "@/lib/details";

/** What a form gets back when it didn't go through. `unclear`: it may have, all the same. `refresh`: only a fresh page can fix it. `paused`: ordering is off. */
export type Refused = { ok: false; message: string; problems?: Problems; unclear?: boolean; refresh?: boolean; paused?: boolean };

export const refuse = (status: number, refused: Omit<Refused, "ok">) => Response.json({ ok: false, ...refused } satisfies Refused, { status });
