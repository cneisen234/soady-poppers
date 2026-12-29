import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import Icon from "@/components/Icon";
import OpenStatus from "@/components/OpenStatus";
import { Actions, Section } from "@/components/Page";
import { PageHead } from "@/components/PageHead";
import Photo from "@/components/Photo";
import Title, { Script } from "@/components/Title";
import { weekRows } from "@/lib/dates";
import { getSettings } from "@/lib/shop";
import { shop } from "@/lib/soady-poppers";

export const metadata: Metadata = {
  title: { absolute: "Visit & Hours — Soady Poppers Soda Pop Shop | Fairview, MI" },
  description: "Find Soady Poppers in Fairview, Michigan. Hours, directions, and where to grab dirty sodas, fresh lemonade and kettle corn — all made fresh at the counter.",
};

const INSIDE = [
  { look: "smallPink", src: "/pre-made-cups.webp", alt: "Grab-and-go cups lined up at Soady Poppers", width: 960, height: 720 },
  { look: "smallTeal", src: "/popcorn.webp", alt: "Fresh kettle corn in the popper", width: 1536, height: 2048 },
  { look: "smallPink", src: "/owners.webp", alt: "The Soady Poppers family", width: 2048, height: 1536 },
] as const;

export default async function VisitPage() {
  const { hours } = await getSettings();
  return (
    <>
      <PageHead
        wash="teal"
        badge={shop.townShort}
        title={
          <>
            Come <Script>Visit</Script>
          </>
        }
      >
        <div className="mt-6">
          <OpenStatus hours={hours} />
        </div>
      </PageHead>

      <Section>
        <div className="grid items-stretch gap-8 lg:grid-cols-2">
          <Card className="p-7">
            <p className="eyebrow mb-2">Open hours</p>
            <Title as="h2" look="callout">
              Hours
            </Title>
            <ul className="mt-5 divide-y divide-charcoal">
              {weekRows(hours).map((row) => (
                <li key={row.day} className="flex items-center justify-between py-2.5 font-semibold">
                  <span className="font-display">{row.day}</span>
                  <span className={row.hours ? "text-teal-deep" : "text-rose-ink"}>{row.hours ?? "Closed"}</span>
                </li>
              ))}
            </ul>
          </Card>

          <div className="flex flex-col gap-6">
            <Card shade="teal" className="p-7">
              <p className="eyebrow mb-2">Find us & say hi</p>
              <Title as="h2" look="callout">
                Get in touch
              </Title>
              <p className="mt-5 text-xs font-bold tracking-wide text-stone uppercase">Find us</p>
              <p className="font-display text-lg leading-tight font-bold text-magenta-deep">{shop.address}</p>
              <p className="mb-6 font-semibold">{shop.cityStateZip}</p>
              <Actions>
                <Button href={shop.mapsHref}>Get Directions</Button>
                <Button look="line" href={shop.facebook}>
                  <Icon name="facebook" size={16} />
                  Facebook
                </Button>
              </Actions>
            </Card>
            <div className="photo photo-teal photo-map relative min-h-75 flex-1 overflow-hidden">
              <iframe src={shop.mapsEmbed} title={`Map to ${shop.name} at ${shop.address}, ${shop.cityStateZip}`} className="absolute inset-0 size-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          </div>
        </div>
        <div className="mt-8 text-center">
          <Button look="teal" href={shop.mapsHref}>
            Open in Google Maps
          </Button>
        </div>
      </Section>

      <Section room="photos">
        <div className="mb-8 text-center">
          <p className="eyebrow mb-2">A peek inside</p>
          <Title as="h2" look="callout">
            Come see us
          </Title>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {INSIDE.map((photo) => (
            <Photo key={photo.src} {...photo} sizes="(min-width: 640px) 33vw, 92vw" className="aspect-4/3" />
          ))}
        </div>
      </Section>

      <Section room="last">
        <div className="callout callout-big p-8 text-center md:p-12">
          <Title as="h2" look="section">
            See you at the <Script>shop</Script>
          </Title>
          <div className="mt-7">
            <Actions middle>
              <Button href="/menu">Browse the Menu</Button>
              <Button look="line" href={shop.mapsHref}>
                Get Directions
              </Button>
            </Actions>
          </div>
        </div>
      </Section>
    </>
  );
}
