# Soady Poppers

The soda pop shop's website and online ordering, at https://www.soadypoppers.com. The shop runs it from Pilot Light (`lib/pilot-light/` is Kindling's site module).

- `npm run dev` runs it on your own computer. The values it needs are listed in `.env.example`.
- Its looks are in `app/globals.css`, its shared parts in `components/`, and its rules (prices, drinks, delivery, what a form accepts) in `lib/`.
- `components/BigPoppa.tsx`, `Mixtapes.tsx`, `Boombox.tsx` and `Tape.tsx` are Big Poppa's Kettle Corn, the shop's popcorn brand.
- The cups are drawn from each drink's own recipe: `lib/mix.ts` has the color of every base and syrup, `lib/draw-cup.ts` fills the cup. A base or syrup that isn't in there yet still shows, in a neutral color.
