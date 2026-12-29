import type { ReactNode } from "react";
import { Card } from "./Card";
import Title from "./Title";

/** A whole page that only has one thing to say. `above`: over its title. `framed`: in a card. */
export default function Message({ above, title, titleRef, framed = false, children }: { above?: ReactNode; title: string; titleRef?: React.Ref<HTMLHeadingElement>; framed?: boolean; children: ReactNode }) {
  const inside = (
    <>
      {above}
      <Title as="h1" look={framed ? "callout" : "message"} ref={titleRef} tabIndex={titleRef ? -1 : undefined}>
        {title}
      </Title>
      {children}
    </>
  );
  return <div className="container mx-auto px-4 py-20 text-center">{framed ? <Card className="mx-auto max-w-lg p-8 md:p-10">{inside}</Card> : <div className="mx-auto max-w-lg">{inside}</div>}</div>;
}
