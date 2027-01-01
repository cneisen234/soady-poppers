import { useId } from "react";
import { baseCalled } from "@/lib/mix";

// colors on purpose: the light and shade on a can.

const CANS = {
  can: { box: "0 0 100 150", body: "M14 20 20 11H80L86 20V130L80 141H20L14 130Z", side: 14, lid: [20, 60] },
  slim: { box: "0 0 84 168", body: "M14 20 20 11H64L70 20V149L64 159H20L14 149Z", side: 14, lid: [20, 44] },
};

/** What a base is poured from. Its name stands under it, so the drawing says nothing. */
export default function Can({ base }: { base: string }) {
  const id = useId();
  const { can, stripe, shape } = baseCalled(base);
  const paint = { "--can": can, "--can-stripe": stripe } as React.CSSProperties;
  if (shape === "pitcher")
    return (
      <svg viewBox="0 0 110 150" aria-hidden="true" style={paint} className="can">
        <path d="M84 50H96Q106 50 106 62V94Q106 106 94 106H84" className="can-handle" />
        <path d="M14 22 24 16H84L80 32 86 132Q86 142 76 142H24Q14 142 14 132L20 32Z" className="can-glass" />
        <path d="M19 52H82L86 132Q86 142 76 142H24Q14 142 14 132Z" fill="var(--can)" />
        <circle cx="38" cy="70" r="14" className="can-lemon" />
        <circle cx="64" cy="100" r="14" className="can-lemon" />
        <path d="M38 58V82M28 64 48 76M48 64 28 76M64 88V112M54 94 74 106M74 94 54 106" className="can-lemon-lines" />
        <path d="M26 40V128" className="can-shine" />
      </svg>
    );
  const { box, body, side, lid } = CANS[shape];
  const [, , width, height] = box.split(" ").map(Number);
  return (
    <svg viewBox={box} aria-hidden="true" style={paint} className="can">
      <defs>
        <linearGradient id={`${id}-round`}>
          <stop stopColor="#000" stopOpacity="0.42" />
          <stop offset="0.16" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.66" stopColor="#000" stopOpacity="0.02" />
          <stop offset="1" stopColor="#000" stopOpacity="0.46" />
        </linearGradient>
        <clipPath id={`${id}-body`}>
          <path d={body} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-body)`}>
        <rect width={width} height={height} fill="var(--can)" />
        <g className="can-stripes">
          <path d={`M0 ${height * 0.34}C18 ${height * 0.26} 30 ${height * 0.26} 46 ${height * 0.34}S76 ${height * 0.42} 104 ${height * 0.32}`} />
          <path d={`M0 ${height * 0.82}C18 ${height * 0.74} 30 ${height * 0.74} 46 ${height * 0.82}S76 ${height * 0.9} 104 ${height * 0.8}`} />
        </g>
        <path d={`M0 0H${width}V20H0ZM0 ${height - 20}H${width}V${height}H0Z`} className="can-metal" />
        <rect width={width} height={height} fill={`url(#${id}-round)`} />
      </g>
      <rect x={lid[0] - 2} y="6" width={lid[1] + 4} height="6" rx="3" className="can-metal" />
      <path d={`M${side + 1} 20H${width - side - 1}M${side + 1} ${height - 20}H${width - side - 1}`} className="can-rim" />
    </svg>
  );
}
