import { useId } from "react";
import { syrupColor } from "@/lib/mix";

// colors on purpose: glass, cap and paper label.

const BODY = "M22 30V58C22 78 4 82 4 108V228H56V108C56 82 38 78 38 58V30Z";
const darker = (percent: number) => `color-mix(in srgb, var(--syrup), #000 ${percent}%)`;

/** A bottle of one syrup. Its label is written over it by what it stands in. */
export default function Bottle({ syrup }: { syrup: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 60 228" aria-hidden="true" className="block h-auto w-full overflow-visible" style={{ "--syrup": syrupColor(syrup) } as React.CSSProperties}>
      <defs>
        <linearGradient id={`${id}-syrup`}>
          <stop stopColor={darker(42)} />
          <stop offset="0.12" stopColor={darker(10)} />
          <stop offset="0.3" stopColor="color-mix(in srgb, var(--syrup), #fff 16%)" />
          <stop offset="0.62" stopColor="var(--syrup)" />
          <stop offset="0.88" stopColor={darker(20)} />
          <stop offset="1" stopColor={darker(48)} />
        </linearGradient>
        <linearGradient id={`${id}-cap`}>
          <stop stopColor="#0b0a0e" />
          <stop offset="0.26" stopColor="#77717e" />
          <stop offset="0.5" stopColor="#2a2630" />
          <stop offset="1" stopColor="#08070a" />
        </linearGradient>
        <linearGradient id={`${id}-label`}>
          <stop stopColor="#cfc5b4" />
          <stop offset="0.2" stopColor="#fffdf7" />
          <stop offset="0.75" stopColor="#fbf5e8" />
          <stop offset="1" stopColor="#c9bda9" />
        </linearGradient>
        <clipPath id={`${id}-glass`}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <path d={BODY} fill="#dfe3dc" />
      <g clipPath={`url(#${id}-glass)`}>
        <path d="M0 50H60V230H0Z" fill={`url(#${id}-syrup)`} />
        <path d="M0 84Q30 96 60 84V104Q30 92 0 104Z" fill="#fff" opacity="0.13" />
      </g>
      <path d="M8.5 222V110C8.500 90 24 82 25.500 62" fill="none" stroke="#fff" strokeWidth="3.200" strokeLinecap="round" opacity="0.7" />
      <path d="M52.5 222V110C52.500 94 41 84 36.500 70" fill="none" stroke="#fff" strokeWidth="1.400" strokeLinecap="round" opacity="0.45" />
      <path d={BODY} fill="none" stroke="#2b1a1a" strokeOpacity="0.28" />
      <rect x="20" y="1" width="20" height="30" rx="3.500" fill={`url(#${id}-cap)`} />
      <path d="M20.5 24h19M24 5v16M27.500 5v16M31 5v16M34.500 5v16" stroke="#000" strokeOpacity="0.45" />
      <rect x="21" y="33" width="18" height="6" rx="2" fill="#f4f1ea" opacity="0.75" />
      <rect x="4" y="112" width="52" height="102" fill={`url(#${id}-label)`} />
      <path d="M4 112H56V115.500H4ZM4 210.500H56V214H4Z" fill={`url(#${id}-syrup)`} />
    </svg>
  );
}
