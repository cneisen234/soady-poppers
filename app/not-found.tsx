import { Button } from "@/components/Button";
import Message from "@/components/Message";
import { Actions } from "@/components/Page";

const Four = () => <span className="font-display text-[clamp(72px,22vw,128px)] leading-none font-bold text-magenta">4</span>;

/** The 0 of 404: a cup, fizzing. */
const Cup = () => (
  <svg viewBox="0 0 60 96" fill="none" stroke="var(--magenta)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="w-[clamp(52px,16vw,92px)] shrink-0">
    <defs>
      <linearGradient id="soda" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--pink-soft)" />
        <stop offset="1" stopColor="var(--lemon-soft)" />
      </linearGradient>
    </defs>
    <g fill="var(--magenta)" stroke="none">
      <circle cx="24" cy="12" r="3" opacity="0.75" />
      <circle cx="36" cy="7" r="2.4" opacity="0.55" />
      <circle cx="31" cy="18" r="1.8" opacity="0.8" />
    </g>
    <path d="M12 34 L18 90 a2 2 0 0 0 2 1.8 h20 a2 2 0 0 0 2-1.8 L50 34 Z" fill="url(#soda)" />
    <rect x="9" y="28" width="44" height="8" rx="3" fill="var(--paper)" />
    <path d="M40 28 L46 8" />
  </svg>
);

export default function NotFound() {
  return (
    <Message
      framed
      title="This page fizzled out"
      above={
        <>
          <div aria-hidden="true" className="mb-4 flex items-center justify-center gap-2 sm:gap-3">
            <Four />
            <Cup />
            <Four />
          </div>
          <p className="sr-only">404 — page not found</p>
        </>
      }
    >
      <p className="mt-2 mb-7 text-lg text-ash">We couldn’t find that one. Let’s get you back to the good stuff.</p>
      <Actions middle>
        <Button href="/">Take me home</Button>
        <Button look="line" href="/menu">
          See the menu
        </Button>
      </Actions>
    </Message>
  );
}
