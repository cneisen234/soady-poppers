import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Actions, Section } from "@/components/Page";
import Photo from "@/components/Photo";
import Title, { Script } from "@/components/Title";

export const metadata: Metadata = {
  title: { absolute: "Our Story — Soady Poppers Soda Pop Shop | Fairview, MI" },
  description: "The story behind Soady Poppers — a family-run soda pop shop in Fairview, Michigan named after the goodest dog around, and home of Big Poppa's Kettle Corn.",
};

export default function AboutPage() {
  return (
    <>
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Photo look="teal" eager src="/real-soady.webp" alt="The real dog behind the Soady Poppers logo" width={1536} height={2048} sizes="(min-width: 416px) 384px, 92vw" className="mx-auto max-w-sm rotate-[-1.5deg]" />
          <div>
            <p className="eyebrow mb-3">Meet the boss</p>
            <Title as="h1" look="section">
              The face behind the shades
            </Title>
            <p className="mt-4 text-lg text-ash">That pup in the pink heart sunglasses on every cup, banner and sign? She’s the real deal — the good girl the whole shop is named for.</p>
          </div>
        </div>
      </Section>

      <Section ground="paper" room="even">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Family-owned</p>
            <Title as="h2" look="section">
              Proud to be part of Fairview
            </Title>
            <p className="mt-4 mb-7 text-lg text-ash">
              Soady Poppers is our family’s little corner of town — and home of{" "}
              <Link href="/big-poppas" className="bp-graffiti text-[1.18em] text-magenta-deep transition-opacity hover:opacity-80">
                Big Poppa’s Kettle Corn
              </Link>
              , popped fresh right here.
            </p>
            <Actions>
              <Button href="/menu">See the Menu</Button>
              <Button look="line" href="/visit">
                Come Visit
              </Button>
            </Actions>
          </div>
          <Photo look="pink" src="/ribbon-cutting.webp" alt="Soady Poppers grand-opening ribbon cutting" width={1749} height={1080} sizes="(min-width: 544px) 512px, 92vw" className="mx-auto max-w-lg" />
        </div>
      </Section>

      <Section ground="teal">
        <div className="text-center">
          <Title as="h2" look="hello">
            Come say <Script color="lemon">hi</Script>
          </Title>
          <p className="mt-4 mb-8 text-lg">Meet the family and find your new favorite drink.</p>
          <Actions middle>
            <Button href="/menu">See the Menu</Button>
            <Button look="cream" href="/visit">
              Hours & Directions
            </Button>
          </Actions>
        </div>
      </Section>
    </>
  );
}
