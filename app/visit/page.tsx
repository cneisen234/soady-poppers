import type { Metadata } from "next";
import { Button } from "@/components/Button";
import Icon from "@/components/Icon";
import OpenSign from "@/components/OpenSign";
import { Actions, Section } from "@/components/Page";
import Photo from "@/components/Photo";
import Sign from "@/components/Sign";
import Title from "@/components/Title";
import { weekRows } from "@/lib/dates";
import { getSettings } from "@/lib/shop";
import { shop } from "@/lib/soady-poppers";

export const metadata: Metadata = {
  title: { absolute: "Visit & Hours — Soady Poppers Soda Pop Shop | Fairview, MI" },
  description: "Find Soady Poppers in Fairview, Michigan. Hours, directions, and where to grab dirty sodas, fresh lemonade and kettle corn — all made fresh at the counter.",
};

const INSIDE = [
  { src: "/pre-made-cups.webp", alt: "Grab-and-go cups lined up at Soady Poppers" },
  { src: "/popcorn.webp", alt: "Fresh kettle corn in the popper" },
  { src: "/owners.webp", alt: "The Soady Poppers family" },
];

export default async function VisitPage() {
  const { hours } = await getSettings();
  return (
    <>
      <Section ground="green" first>
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="mx-auto w-full max-w-115">
            <OpenSign hours={hours} size="large" />
          </div>
          <div className="board p-6 md:p-10">
            <Sign as="h1" look="part" color="green" label={shop.name}>
              Hours
            </Sign>
            <ul className="dotted mt-5 font-display text-lg font-semibold text-pine">
              {weekRows(hours).map((row) => (
                <li key={row.day} className="flex items-center justify-between py-2">
                  <span>{row.day}</span>
                  <span className={row.hours ? "" : "text-magenta-ink"}>{row.hours ?? "Closed"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section ground="yellow">
        <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="board self-center p-6 md:p-10">
            <Sign as="h2" look="board" color="orange" label="Find us">
              {shop.address}
            </Sign>
            <p className="mt-5 text-lg font-semibold">{shop.cityStateZip}</p>
            <p className="mt-1 mb-7 text-lg">
              <a href={shop.phoneHref} className="tap font-semibold underline underline-offset-4">
                {shop.phone}
              </a>
            </p>
            <Actions>
              <Button href={shop.mapsHref}>Get Directions</Button>
              <Button look="line" href={shop.facebook}>
                <Icon name="facebook" size={16} />
                Facebook
              </Button>
            </Actions>
          </div>
          <div className="frame">
            <iframe src={shop.mapsEmbed} title={`Map to ${shop.name} at ${shop.address}, ${shop.cityStateZip}`} className="block h-85 w-full lg:h-100" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          </div>
        </div>
      </Section>

      <Section ground="cream">
        <div className="mb-8">
          <Title as="h2" look="section">
            A peek inside
          </Title>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {INSIDE.map((photo) => (
            <Photo key={photo.src} {...photo} sizes="(min-width: 640px) 33vw, 92vw" shape="aspect-4/3" />
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <Button href="/menu">Browse the Menu</Button>
        </div>
      </Section>
    </>
  );
}
