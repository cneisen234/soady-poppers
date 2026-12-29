"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { WeekHours } from "@/lib/dates";
import type { SiteNavLink } from "@/lib/pilot-light";
import { shop } from "@/lib/soady-poppers";
import { Brand } from "./Brand";
import { Button, RoundButton, TextLink } from "./Button";
import OpenStatus from "./OpenStatus";
import { OrderOrCall } from "./OrderBar";
import { useDialog } from "./use-dialog";

const SCROLLED_PX = 10;
const LINK_AFTER_LINK_MS = 60;

/** `canOrder`: online ordering is on in Pilot Light. */
export default function Navigation({ hours, links, canOrder }: { hours: WeekHours | null; links: SiteNavLink[]; canOrder: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > SCROLLED_PX);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const overlayRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const close = () => setIsOpen(false);
  useDialog(isOpen, close, overlayRef, toggleRef);

  const here = (href: string) => (pathname === href ? "page" : undefined);
  const bar = "block h-0.5 w-full origin-center rounded-full transition-all";

  return (
    <>
      <nav aria-label="Main" className={`sticky top-0 z-50 border-b transition-all ${scrolled ? "glass border-pink/30" : "border-transparent bg-cream"}`}>
        <div className="container mx-auto flex h-18 items-center justify-between px-4 py-3">
          <Link href="/" className="group" onClick={close}>
            <Brand inHeader />
          </Link>

          <ul className="hidden items-center gap-1 font-display text-sm font-semibold lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={here(l.href)}
                  className="relative px-3 py-2 whitespace-nowrap xl:px-4 transition-colors after:absolute after:bottom-0.5 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full hover:opacity-70 aria-[current]:text-magenta-deep aria-[current]:after:bg-magenta"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-4 lg:flex">
            <div className="flex flex-col items-end text-xs leading-tight font-semibold text-stone">
              <OpenStatus hours={hours} />
              <TextLink look="plain" href={shop.phoneHref}>
                {shop.phone}
              </TextLink>
            </div>
            {canOrder && (
              <Button kind="small" href="/order">
                Order Online
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2.5 lg:hidden">
            <OpenStatus short hours={hours} />
            <RoundButton look="menu" onClick={() => setIsOpen(!isOpen)} label={isOpen ? "Close menu" : "Open menu"} aria-expanded={isOpen} aria-controls="phone-menu" ref={toggleRef}>
              <span aria-hidden="true" className="flex h-4 w-5 flex-col justify-between *:bg-current">
                <span className={`${bar} ${isOpen ? "translate-y-1.75 rotate-45" : ""}`} />
                <span className={`${bar} ${isOpen ? "opacity-0" : ""}`} />
                <span className={`${bar} ${isOpen ? "-translate-y-1.75 -rotate-45" : ""}`} />
              </span>
            </RoundButton>
          </div>
        </div>
      </nav>

      <div
        id="phone-menu"
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!isOpen}
        className={`on-teal glow-pink glow-lemon glow-menu fixed inset-0 z-45 flex flex-col overflow-hidden transition-all duration-300 lg:hidden ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <div className="relative z-10 flex-1 overflow-y-auto">
          <ul className="flex min-h-full flex-col justify-center gap-1 px-8 pt-24 pb-10">
            {links.map((l, i) => (
              <li key={l.href} className={isOpen ? "fade-in-up" : ""} style={{ animationDelay: `${i * LINK_AFTER_LINK_MS}ms` }}>
                <Link href={l.href} onClick={close} aria-current={here(l.href)} className="block py-2.5 font-script text-4xl text-bone aria-[current]:text-lemon">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {canOrder && (
          <div className="relative z-10">
            <OrderOrCall onLeave={close} />
          </div>
        )}
      </div>
    </>
  );
}
