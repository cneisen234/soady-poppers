import Link from "next/link";
import { KettleCornBand } from "@/components/BigPoppa";
import { Button } from "@/components/Button";
import Cup from "@/components/Cup";
import DrinkShelf, { type OnShelf } from "@/components/DrinkShelf";
import OpenSign from "@/components/OpenSign";
import { Actions, Section } from "@/components/Page";
import Photo from "@/components/Photo";
import { HeroSign } from "@/components/Sign";
import Sticker from "@/components/Sticker";
import Title from "@/components/Title";
import { aFew, menuParts, SIGNATURE } from "@/lib/menu";
import type { Product } from "@/lib/pricing";
import { getShop } from "@/lib/shop";

const ON_SHELF = 6;
/** On the counter, from left to right. */
const ON_COUNTER = ["Blue Lagoon", "Sunset Sipper", "Berry Babe"];
const PLACES = ["bottom-5 left-[4%] w-[33%]", "-bottom-1 left-[29%] z-1 w-[45%]", "right-0 bottom-5 w-[33%]"];

const forShelf = ({ id, name, description, mix }: Product): OnShelf => ({ id, name, description, mix });

export default async function Home() {
  const shop = await getShop();
  const shelves = menuParts(shop).map((part) => {
    const few = aFew(part, ON_SHELF);
    return { id: part.id, label: part.label, price: few[0].price, drinks: few.map((d) => forShelf(d.product)) };
  });
  const counter = ON_COUNTER.flatMap((name) => shop.products.find((p) => p.name === name) ?? []);

  return (
    <>
      <section className="wall wall-once relative overflow-hidden [--counter-high:6.2rem] lg:[--counter-high:8rem]">
        <div className="relative container mx-auto flex flex-col items-center px-4 pt-8 lg:h-170 lg:items-start lg:pt-16">
          <div className="relative z-2">
            <HeroSign label="Have a flavor combo in mind?">
              Let’s make
              <br />
              it happen.
            </HeroSign>
            <div className="mt-7 flex flex-wrap justify-center gap-3 lg:ml-8 lg:justify-start">
              <Button href="/order?drink=new">Build your own</Button>
              <Button look="paper" href="/menu">
                See the menu
              </Button>
            </div>
          </div>
          <div className="mt-8 w-56 lg:absolute lg:top-6 lg:right-4 lg:mt-0 lg:w-64">
            <OpenSign hours={shop.settings.hours} size="small" />
          </div>
          <ul className="relative z-1 mt-4 mb-14 h-84 w-full max-w-100 lg:absolute lg:right-16 lg:bottom-14 lg:mb-0 lg:h-120 lg:w-150 lg:max-w-none xl:right-20">
            {counter.map((p, i) => (
              <li key={p.id} className={`absolute ${PLACES[i]}`}>
                <Link href={`/order?drink=${p.id}`} aria-label={`Customize ${p.name}`} className="stands relative z-0 block transition-transform hover:-translate-y-1">
                  <Cup large mix={p.mix} />
                  {i === 1 && p.mix && (
                    <span className="absolute right-[-12%] bottom-[9%] block w-[52%]">
                      <Sticker over={p.mix.syrups.join(" + ")} under={p.name} />
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="counter" />
      </section>

      <Section ground="cream">
        <div className="mb-6">
          <Title as="h2" look="section">
            What are we sippin’ today?
          </Title>
        </div>
        <DrinkShelf shelves={shelves} />
        <div className="mt-12 flex justify-center">
          <Button look="line" href="/menu">
            See the full menu
          </Button>
        </div>
      </Section>

      <Section ground="teal">
        <div className="grid items-center gap-10 text-center lg:grid-cols-2 lg:gap-16 lg:text-left">
          <div className="mx-auto w-60 drop-shadow-2xl lg:w-80">
            <Cup large mix={SIGNATURE.mix} />
          </div>
          <div>
            <p className="eyebrow">Soady Poppers signature flavor</p>
            <h2 className="mt-2 mb-5 font-script text-3xl leading-tight font-normal tracking-normal whitespace-nowrap text-pink-light min-[22rem]:text-4xl sm:text-5xl lg:text-6xl">{SIGNATURE.name}</h2>
            <p className="font-display text-2xl font-semibold">{SIGNATURE.says}</p>
            <ul className="mt-5 mb-3 flex flex-wrap justify-center gap-x-6 gap-y-1 text-lg lg:justify-start">
              {SIGNATURE.holds.map((thing) => (
                <li key={thing} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-pink" />
                  {thing}
                </li>
              ))}
            </ul>
            <p>{SIGNATURE.note}</p>
          </div>
        </div>
      </Section>

      <KettleCornBand />

      <Section ground="blue">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="grid grid-cols-2 items-start gap-4">
            <div className="-rotate-2">
              <Photo src="/owners.webp" alt="The Soady Poppers family" sizes="(min-width: 1024px) 25vw, 45vw" shape="aspect-3/4 [--show:62%_50%]" />
            </div>
            <div className="mt-8 rotate-2">
              <Photo src="/real-soady.webp" alt="The real mascot dog behind Soady Poppers" sizes="(min-width: 1024px) 25vw, 45vw" shape="aspect-3/4" />
            </div>
          </div>
          <div className="board p-7 md:p-10">
            <p className="eyebrow mb-2">A little family shop</p>
            <Title as="h2" look="section">
              Small town. Big flavor. Real people.
            </Title>
            <p className="mt-4 mb-7 text-lg text-ash">
              Soady Poppers is a family-run spot right here in Fairview, named after the goodest dog around, built on fresh ingredients, endless flavor combos and a whole lot of small-town heart.
            </p>
            <Actions>
              <Button href="/about">Our Story</Button>
              <Button look="line" href="/visit">
                Visit & Hours
              </Button>
            </Actions>
          </div>
        </div>
      </Section>

      <Section ground="cream">
        <div className="text-center">
          <Title as="h2" look="section">
            Get poppin’
          </Title>
          <div className="mt-7">
            <Actions middle>
              <Button href="/menu">See the Menu</Button>
              <Button look="line" href="/visit">
                Hours & Directions
              </Button>
            </Actions>
          </div>
        </div>
      </Section>
    </>
  );
}
