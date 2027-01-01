import type { ReactNode } from "react";
import { Board } from "./Board";
import Title from "./Title";

/** A whole page that only has one thing to say, on a board on the wall. `above`: over its title. */
export default function Message({ above, title, titleRef, children }: { above?: ReactNode; title: string; titleRef?: React.Ref<HTMLHeadingElement>; children: ReactNode }) {
  return (
    <div className="wall min-h-full px-4 pt-16 pb-36 text-center">
      <Board className="mx-auto max-w-xl px-6 py-10 md:px-12 md:py-14">
        {above}
        <Title as="h1" look="message" ref={titleRef} tabIndex={titleRef ? -1 : undefined}>
          {title}
        </Title>
        {children}
      </Board>
    </div>
  );
}
