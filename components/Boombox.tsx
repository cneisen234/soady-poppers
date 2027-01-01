import type { Flavor } from "@/lib/big-poppa";
import Tape from "./Tape";

// colors on purpose: a boombox's own chrome and plastic.

const SPEAKERS = [196, 744];
const LONG_NAME = 13;
const KEYS = ["M0-7v14L12 0z", "M-6-6h5v12h-5zM3-6h5v12h-5z", "M-6-6h12v12H-6z", "M-8-6v12L1 0zM1-6v12L10 0z", "M8-6v12L-1 0zM-1-6v12L-10 0z"];

/** Its speakers are full of the popcorn that plays; a flavor without a photo has plain ones. */
export default function Boombox({ flavor, turns }: { flavor: Flavor; turns: boolean }) {
  return (
    <svg viewBox="0 0 940 490" role="img" aria-label={`A boombox playing ${flavor.name}`} className={`boombox ${flavor.color}`}>
      <defs>
        <pattern id="boombox-mesh" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill="#26242b" />
          <circle cx="4.5" cy="4.5" r="2.7" fill="#0b0a0d" />
        </pattern>
        <linearGradient id="boombox-chrome" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f6f5f8" />
          <stop offset="0.3" stopColor="#8d8a95" />
          <stop offset="0.52" stopColor="#e9e7ee" />
          <stop offset="0.75" stopColor="#6d6a75" />
          <stop offset="1" stopColor="#c8c5cf" />
        </linearGradient>
        <linearGradient id="boombox-case" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c9c7cf" />
          <stop offset="0.05" stopColor="#8f8c97" />
          <stop offset="0.5" stopColor="#74717c" />
          <stop offset="1" stopColor="#4b4852" />
        </linearGradient>
        <radialGradient id="boombox-deep">
          <stop offset="0.72" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </radialGradient>
        {SPEAKERS.map((x) => (
          <clipPath key={x} id={`boombox-${x}`}>
            <circle cx={x} cy="292" r="117" />
          </clipPath>
        ))}
      </defs>

      <path d="M150 96V46Q150 16 182 16H758Q790 16 790 46V96" fill="none" stroke="#1b191f" strokeWidth="26" />
      <path d="M150 96V46Q150 16 182 16H758Q790 16 790 46V96" fill="none" stroke="url(#boombox-chrome)" strokeWidth="16" />
      <rect x="250" y="5" width="440" height="24" rx="12" fill="#1f1d23" />
      <rect x="12" y="78" width="916" height="402" rx="26" fill="#17151a" />
      <rect x="18" y="82" width="904" height="390" rx="22" fill="url(#boombox-case)" />
      <rect x="34" y="98" width="872" height="358" rx="14" fill="#232127" />

      <rect x="350" y="112" width="240" height="54" rx="6" fill="#0a0d0b" stroke="#47444e" strokeWidth="2" />
      <text x="470" y="148" textAnchor="middle" fontSize={flavor.name.length > LONG_NAME ? 25 : 29} className="boombox-screen">
        {flavor.name}
      </text>

      {SPEAKERS.map((x) => (
        <g key={x}>
          <circle cx={x} cy="292" r="141" fill="#0c0b0e" />
          <circle cx={x} cy="292" r="137" fill="url(#boombox-chrome)" />
          <circle cx={x} cy="292" r="122" fill="#0b0a0d" />
          {flavor.photo ? (
            <image href={flavor.photo} x={x - 118} y="174" width="236" height="236" preserveAspectRatio="xMidYMid slice" clipPath={`url(#boombox-${x})`} />
          ) : (
            <>
              <circle cx={x} cy="292" r="117" fill="url(#boombox-mesh)" />
              <circle cx={x} cy="292" r="62" fill="#1a181e" stroke="#38353f" strokeWidth="3" />
              <circle cx={x} cy="292" r="30" fill="var(--flavor)" />
            </>
          )}
          <circle cx={x} cy="292" r="117" fill="url(#boombox-deep)" />
        </g>
      ))}

      <rect x="344" y="180" width="252" height="176" rx="10" fill="#0d0c10" stroke="#8d8a95" strokeWidth="4" />
      {/* A new key for each tape, or its reels would only turn once. */}
      <svg x="360" y="192" width="220" height="139" viewBox="0 0 200 126">
        <Tape key={flavor.name} flavor={flavor} turns={turns} />
      </svg>
      <path d="M350 186H480L400 350H350Z" fill="#fff" opacity="0.07" />
      <text x="470" y="349" textAnchor="middle" fontSize="11" letterSpacing="2" fill="#b8b4c0" className="boombox-small">
        BPKC
      </text>
      {KEYS.map((sign, i) => (
        <g key={sign} transform={`translate(${370 + i * 50} 392)`}>
          <rect x="-21" y="-17" width="42" height="36" rx="4" fill={i ? "url(#boombox-chrome)" : "var(--flavor)"} stroke="#111" strokeWidth="2" />
          <path d={sign} fill="#1b191f" />
        </g>
      ))}
      <rect x="352" y="424" width="236" height="14" rx="7" fill="#0d0c10" />
      <rect x="354" y="426" width="150" height="10" rx="5" fill="var(--flavor)" />
    </svg>
  );
}
