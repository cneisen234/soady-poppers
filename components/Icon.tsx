const LINES = {
  arrow: [20, "M4 10h12m0 0l-4-4m4 4l-4 4", 2],
  cart: [24, "M8 21a1 1 0 1 0 2 0a1 1 0 1 0-2 0M19 21a1 1 0 1 0 2 0a1 1 0 1 0-2 0M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6", 2],
  cup: [24, "M5.9 6h12.2a1.1 1.1 0 0 1 1.1 1.1v.4a1.1 1.1 0 0 1-1.1 1.1H5.9a1.1 1.1 0 0 1-1.1-1.1v-.4A1.1 1.1 0 0 1 5.9 6zM14.6 6l1.6-3.6M6.8 8.6 8.6 21h6.8l1.8-12.4zM7.6 12.4h8.8", 1.4],
  down: [12, "M2.5 4.5 6 8l3.5-3.5", 2.2],
  lock: [14, "M3.8 6h6.4a1.3 1.3 0 0 1 1.3 1.3v3.9a1.3 1.3 0 0 1-1.3 1.3H3.8a1.3 1.3 0 0 1-1.3-1.3V7.3A1.3 1.3 0 0 1 3.8 6zM4.5 6V4.5a2.5 2.5 0 0 1 5 0V6", 1.4],
} as const;

const SHAPES = {
  facebook: "M22 12a10 10 0 10-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0022 12z",
  phone: "M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2a1 1 0 011-.24 11.4 11.4 0 003.6.58 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1 11.4 11.4 0 00.57 3.6 1 1 0 01-.24 1l-2.2 2.2z",
} as const;

type Props = { name: keyof typeof LINES | keyof typeof SHAPES; /** In pixels. */ size: number };

/** A drawing in the color of the words around it. */
export default function Icon({ name, size }: Props) {
  const given = { width: size, height: size, className: "shrink-0", "aria-hidden": true };
  if (name in SHAPES)
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" {...given}>
        <path d={SHAPES[name as keyof typeof SHAPES]} />
      </svg>
    );
  const [grid, path, line] = LINES[name as keyof typeof LINES];
  return (
    <svg viewBox={`0 0 ${grid} ${grid}`} fill="none" stroke="currentColor" strokeWidth={line} strokeLinecap="round" strokeLinejoin="round" {...given}>
      <path d={path} />
    </svg>
  );
}
