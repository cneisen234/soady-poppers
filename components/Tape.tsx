import { useId } from "react";
import type { Flavor } from "@/lib/big-poppa";

// colors on purpose: a cassette's own plastic and paper.

const SPOKES = [0, 60, 120, 180, 240, 300];
const LONG_NAME = 13;

const Reel = ({ x, turns }: { x: number; turns: boolean }) => (
  <g className={turns ? "reel" : ""}>
    <circle cx={x} cy="66" r="12.5" fill="#f4f1ea" />
    {SPOKES.map((a) => (
      <rect key={a} x={x - 1.6} y="55.5" width="3.2" height="6" fill="#1b191f" transform={`rotate(${a} ${x} 66)`} />
    ))}
    <circle cx={x} cy="66" r="5" fill="#1b191f" />
  </g>
);

const Screw = ({ at: [x, y] }: { at: [number, number] }) => <circle cx={x} cy={y} r="2.6" fill="#77727f" />;

/** A flavor on a cassette, like the wall of them in the popcorn room. `turns`: its reels run for a moment. */
export default function Tape({ flavor, turns = false }: { flavor: Flavor; turns?: boolean }) {
  const id = useId();
  return (
    <svg viewBox="0 0 200 126" role="img" aria-label={flavor.name} className={`tape ${flavor.color}`}>
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4a4750" />
          <stop offset="0.08" stopColor="#2a282f" />
          <stop offset="1" stopColor="#131217" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="198" height="124" rx="8" fill={`url(#${id}-shell)`} stroke="#08070a" strokeWidth="1.5" />
      <rect x="13" y="11" width="174" height="82" rx="4" fill="#F8F3E6" />
      <rect x="13" y="42" width="174" height="51" fill="var(--flavor)" />
      <path d="M19 35.5h162" stroke="#b9ae98" strokeWidth="0.8" />
      <text x="22" y="32" fontSize={flavor.name.length > LONG_NAME ? 15.5 : 18} className="tape-name">
        {flavor.name}
      </text>
      <rect x="44" y="49" width="112" height="34" rx="17" fill="#17151b" />
      <rect x="78" y="54" width="44" height="24" rx="2" fill="#4c3326" />
      <path d="M78 54h16a22 22 0 0 1 0 24H78z" fill="#20130d" />
      <Reel x={62} turns={turns} />
      <Reel x={138} turns={turns} />
      <path d="M44 125l7-23h98l7 23z" fill="#0f0e13" stroke="#3c3943" />
      <circle cx="76" cy="115" r="3.5" fill="#000" stroke="#55515d" />
      <circle cx="124" cy="115" r="3.5" fill="#000" stroke="#55515d" />
      <Screw at={[8, 8]} />
      <Screw at={[192, 8]} />
      <Screw at={[8, 118]} />
      <Screw at={[192, 118]} />
    </svg>
  );
}
