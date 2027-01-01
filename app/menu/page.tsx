import type { Metadata } from "next";
import { KettleCornBand } from "@/components/BigPoppa";
import { Button } from "@/components/Button";
import { Pill } from "@/components/Choices";
import JumpBox from "@/components/JumpBox";
import { Actions, Section } from "@/components/Page";
import Sign from "@/components/Sign";
import { type MenuPart, menuParts, POPCORN_SECTION } from "@/lib/menu";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Menu — Dirty Sodas, Lemonade, Energy & Kettle Corn",
  description:
    "The full Soady Poppers menu: dirty sodas, fresh-squeezed lemonade, Main Character energy refreshers, Fizzy Fix sparkling waters, iced & chai lattes, and Big Poppa's gourmet kettle corn. Made fresh in Fairview, MI.",
};

function Part({ part: { id, title, says, wall, boards }, first }: { part: MenuPart; first: boolean }) {
  // A part that is one board carries its name only once.
  const isOneBoard = boards.length === 1 && boards[0].name === title;
  return (
    <Section id={id} ground={wall} first={first}>
      {!isOneBoard && (
        <div className="mb-7">
          <Sign as="h2" look="part" color={boards[0].color}>
            {title}
          </Sign>
          {says && <p className="sign-label mt-3">{says}</p>}
        </div>
      )}
      <div className={isOneBoard ? "" : "gap-x-8 md:columns-2"}>
        {boards.map(({ name, color, price, drinks }) => (
          <div key={name} className="board mb-8 break-inside-avoid p-6 md:p-9">
            <Sign as={isOneBoard ? "h2" : "h3"} look={isOneBoard ? "part" : "board"} color={color} label={price}>
              {name}
            </Sign>
            {isOneBoard && says && <p className="mt-4 text-lg text-ash">{says}</p>}
            <ul className={`dotted mt-4 ${isOneBoard ? "md:grid md:grid-cols-2 md:gap-x-10" : ""}`}>
              {drinks.map((d) => (
                <li key={d.id} className="pt-2.5 pb-4">
                  <p className="font-display text-xl leading-tight font-semibold">{d.name}</p>
                  {d.description && <p className="mt-0.5 text-ash">{d.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

export default async function MenuPage() {
  const parts = menuParts(await getShop());
  const jumps = [...parts, POPCORN_SECTION].map(({ id, label }) => ({ id, label }));
  return (
    <>
      <div className="wall wall-yellow">
        <div className="container mx-auto px-4 pt-10 pb-10 md:pt-16">
          <Sign as="h1" look="page" color="orange" label="Made fresh to order">
            The Menu
          </Sign>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href="/order">Order Online</Button>
            <Button look="paper" href="/visit">
              Hours & Directions
            </Button>
          </div>
        </div>
      </div>

      <nav aria-label="Menu sections" className="glass sticky top-18 z-30 border-y border-border">
        <div className="container mx-auto px-4 py-3">
          <ul className="no-scrollbar hidden gap-2 overflow-x-auto p-1 sm:flex">
            {jumps.map((j) => (
              <li key={j.id}>
                <Pill href={`#${j.id}`}>{j.label}</Pill>
              </li>
            ))}
          </ul>
          <div className="sm:hidden">
            <JumpBox parts={jumps} />
          </div>
        </div>
      </nav>

      {parts.map((part, i) => (
        <Part key={part.id} part={part} first={i === 0} />
      ))}

      <KettleCornBand id={POPCORN_SECTION.id} />

      <Section ground="cream">
        <div className="text-center">
          <p className="mb-6 font-display text-3xl font-semibold">Ready for a pop?</p>
          <Actions middle>
            <Button href="/order">Order Online</Button>
            <Button look="line" href="/visit">
              Hours & Directions
            </Button>
          </Actions>
        </div>
      </Section>
    </>
  );
}
