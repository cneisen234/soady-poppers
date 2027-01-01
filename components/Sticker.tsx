import { useId } from "react";

const LARGEST = 21;
const LETTER_WIDE = 0.47;
const ROOM = { over: 235, under: 215 };

/** As large as the words fit around the edge. */
const sizeFor = (words: string, room: number) => Math.min(LARGEST, room / Math.max(1, words.length * LETTER_WIDE));

/** The round sticker on the shop's grab-and-go cups: what's in the drink over the dog, its name under her. */
export default function Sticker({ over, under }: { over: string; under: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="sticker block h-auto w-full">
      <defs>
        <path id={`${id}-over`} d="M17.5 100a82.500 82.500 0 0 1 165 0" />
        <path id={`${id}-under`} d="M7 100a93 93 0 0 0 186 0" />
      </defs>
      <circle cx="100" cy="100" r="99" fill="var(--paper)" />
      <image href="/mark.webp" x="35" y="35" width="130" height="130" />
      <text textAnchor="middle" fontSize={sizeFor(over, ROOM.over)}>
        <textPath href={`#${id}-over`} startOffset="50%">
          {over}
        </textPath>
      </text>
      <text textAnchor="middle" fontSize={sizeFor(under, ROOM.under)}>
        <textPath href={`#${id}-under`} startOffset="50%">
          {under}
        </textPath>
      </text>
    </svg>
  );
}
