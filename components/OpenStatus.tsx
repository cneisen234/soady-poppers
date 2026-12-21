'use client';

import { type WeekHours } from '@/lib/status';
import { useOpenStatus } from './use-open-status';

type Props = {
  /** compact = just the dot + Open/Closed (for the tight mobile bar) */
  compact?: boolean;
  className?: string;
  hours?: WeekHours;
};

// Branded open/closed pill. Green when open, pink when closed, with a live
// pulsing dot. Renders a neutral placeholder on the server, then hydrates with
// the real value to avoid a clock-driven hydration mismatch.
export default function OpenStatus({ compact = false, className = '', hours }: Props) {
  const status = useOpenStatus(hours);

  const open = status?.open ?? false;
  const hydrated = status !== null;
  const text = !hydrated ? 'Hours' : compact ? status!.short : status!.sub;

  // Colors: green = open, pink = closed, muted stone = pre-hydration placeholder
  // Pine and rose, deepened just enough to hold 4.5:1 on their wash even when the scrolled header turns
  // see-through over the dark Big Poppa's sections (5.7:1 on plain cream).
  const fg = !hydrated ? 'var(--stone)' : open ? '#285E4C' : '#8B3B56';
  const bg = !hydrated
    ? 'rgba(138,131,144,0.12)'
    : open
      ? 'rgba(78,158,126,0.15)'
      : 'rgba(240,121,159,0.16)';
  const border = !hydrated
    ? 'rgba(138,131,144,0.25)'
    : open
      ? 'rgba(78,158,126,0.4)'
      : 'rgba(216,91,132,0.4)';
  const dot = !hydrated ? 'var(--stone)' : open ? 'var(--leaf)' : 'var(--pink-deep)';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 leading-none whitespace-nowrap ${className}`}
      style={{
        backgroundColor: bg,
        border: `1.5px solid ${border}`,
        color: fg,
        fontFamily: 'var(--font-fredoka)',
        fontWeight: 600,
        fontSize: compact ? '0.72rem' : '0.76rem',
      }}
      aria-label={hydrated ? (open ? 'Open now' : 'Currently closed') : undefined}
    >
      <span
        className={`rounded-full ${open ? 'twinkle' : ''}`}
        style={{ width: '0.5rem', height: '0.5rem', backgroundColor: dot }}
        aria-hidden="true"
      />
      {text}
    </span>
  );
}
