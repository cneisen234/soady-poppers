import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Actions, Section } from "@/components/Page";
import Photo from "@/components/Photo";
import Sign from "@/components/Sign";
import SoadysShades from "@/components/SoadysShades";

export const metadata: Metadata = {
  title: { absolute: "Our Story — Soady Poppers Soda Pop Shop | Fairview, MI" },
  description: "The story behind Soady Poppers — a family-run soda pop shop in Fairview, Michigan named after the goodest dog around, and home of Big Poppa's Kettle Corn.",
};

export default function AboutPage() {
  return (
    <>
      <Section ground="blue" first>
        <SoadysShades>
          <Sign as="h1" look="board" color="green" label="Meet the boss">
            The face behind the shades
          </Sign>
          <p className="mt-6 text-lg text-ash">That pup in the pink heart sunglasses on every cup, banner and sign? She’s the real deal — the good girl the whole shop is named for.</p>
        </SoadysShades>
      </Section>

      <Section ground="green">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="board p-7 md:p-10">
            <Sign as="h2" look="board" color="berry" label="Family-owned">
              Proud to be part of Fairview
            </Sign>
            <p className="mt-6 mb-7 text-lg text-ash">
              Soady Poppers is our family’s little corner of town — and home of{" "}
              <Link href="/big-poppas" className="font-graffiti text-[1.18em] tracking-wide text-magenta-ink underline decoration-1 underline-offset-4">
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
          <Photo src="/ribbon-cutting.webp" alt="Soady Poppers grand-opening ribbon cutting" sizes="(min-width: 1024px) 50vw, 92vw" shape="aspect-[1749/1080]" />
        </div>
      </Section>

      <Section ground="teal">
        <div className="text-center">
          <h2 className="font-script text-5xl leading-tight font-normal tracking-normal text-pink-light">Come say hi</h2>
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
