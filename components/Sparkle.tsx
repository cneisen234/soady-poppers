/** One of the logo's sparkles. `className`: where it stands, its size and color. */
export default function Sparkle({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute select-none ${className}`}>
      ✦
    </span>
  );
}
