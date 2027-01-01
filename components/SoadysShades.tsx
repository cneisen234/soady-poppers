"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Board } from "./Board";
import { Button } from "./Button";
import Photo from "./Photo";

// colors on purpose: the sunglasses in the logo.

/* Traced from the logo. */
const RIMS = "M347 178C318 128 252 118 206 136C150 158 136 222 152 282C178 372 268 452 366 512C446 452 520 380 538 290C556 200 520 150 450 140C400 134 366 150 347 178ZM823 203C800 168 752 152 706 160C634 172 600 228 610 300C626 400 716 470 820 530C930 470 1030 400 1048 312C1062 232 1022 172 948 166C892 160 846 174 823 203Z";
const LENSES = "M345 236C325 196 280 174 236 184C192 196 180 240 192 284C214 352 290 408 362 452C430 400 482 350 496 282C508 216 478 186 430 186C390 186 362 206 345 236ZM823 261C806 224 766 204 722 206C664 212 640 262 650 314C668 384 744 438 820 484C902 436 986 386 1002 316C1012 256 984 212 926 212C880 212 842 230 823 261Z";
const MOSTLY_SEEN = 0.6;

/** The logo's sunglasses on the dog it was drawn from. They slide down once she's on screen. `children`: the words beside her. */
export default function SoadysShades({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        watcher.disconnect();
        setOn(true);
      },
      { threshold: MOSTLY_SEEN },
    );
    if (ref.current) watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
      <div ref={ref} className="mx-auto w-full max-w-125">
        <Photo eager src="/real-soady.webp" alt={`The real dog behind the Soady Poppers logo${on ? ", in her pink heart sunglasses" : ""}`} sizes="(min-width: 1024px) 50vw, 92vw" shape="aspect-3/4">
          <svg viewBox="0 0 825 1100" aria-hidden="true" className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="shades-rim" x1="0" y1="0" x2="0.3" y2="1">
                <stop stopColor="#FF9DBD" />
                <stop offset="0.45" stopColor="#EE6F98" />
                <stop offset="1" stopColor="#C9426F" />
              </linearGradient>
              <linearGradient id="shades-lens" x1="0.1" y1="0" x2="0.7" y2="1">
                <stop stopColor="#55454f" />
                <stop offset="0.4" stopColor="#211a1f" />
                <stop offset="1" stopColor="#0c090b" />
              </linearGradient>
              <filter id="shades-shadow" x="-20%" y="-20%" width="140%" height="150%">
                <feGaussianBlur stdDeviation="16" />
              </filter>
            </defs>
            <g className={`shades ${on ? "" : "shades-off"}`}>
              <g transform="translate(408 330) rotate(23.4) scale(0.535) translate(-340 -268)">
                <path d={RIMS} transform="translate(10 34)" filter="url(#shades-shadow)" opacity="0.5" />
                <path d="M1030 236C1090 226 1150 226 1196 236L1192 272C1140 262 1090 264 1040 280Z" fill="#B53A64" />
                <path d="M528 236C556 226 592 226 620 238L612 292C590 280 560 280 536 290Z" fill="#DB5C88" />
                <path d={RIMS} fill="url(#shades-rim)" stroke="#8E2C4E" strokeWidth="4" />
                <path d={LENSES} fill="url(#shades-lens)" stroke="#9E3559" strokeWidth="5" />
                <g fill="none" stroke="#fff" strokeLinecap="round" strokeWidth="8" opacity="0.62">
                  <path d="M168 228C174 180 210 154 252 152M630 250C640 204 676 182 720 178M890 186C930 178 974 184 1002 208" />
                </g>
                <g fill="#fff">
                  <ellipse cx="240" cy="234" rx="30" ry="24" opacity="0.5" transform="rotate(-30 240 234)" />
                  <ellipse cx="712" cy="264" rx="34" ry="27" opacity="0.5" transform="rotate(-30 712 264)" />
                  <path d="M420 214 300 400 330 424 462 226ZM920 240 770 448 806 470 966 262Z" opacity="0.07" />
                </g>
              </g>
            </g>
          </svg>
        </Photo>
      </div>
      <Board className="p-7 md:p-10">
        {children}
        <div className="mt-7">
          <Button onClick={() => setOn(!on)}>{on ? "Take her shades off" : "Put her shades on"}</Button>
        </div>
      </Board>
    </div>
  );
}
