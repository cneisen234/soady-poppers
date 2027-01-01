import type { Metadata } from "next";
import Image from "next/image";
import { PaintEdge, PoppasLogo } from "@/components/BigPoppa";
import { Button } from "@/components/Button";
import Mixtapes from "@/components/Mixtapes";
import Tape from "@/components/Tape";
import { bigPoppa } from "@/lib/big-poppa";
import { shop } from "@/lib/soady-poppers";

export const metadata: Metadata = {
  title: { absolute: "Big Poppa's Kettle Corn — Fresh Batch, Big Flavor | Soady Poppers, Fairview MI" },
  description:
    "Big Poppa's Kettle Corn — Soady Poppers' popcorn sub-brand. Fresh-batch, hand-bagged kettle corn with an attitude: Original Kettle, Caramel Apple, Choco Cherry, Big Apple and the premium Elite Eats collection. Popped fresh in Fairview, Michigan.",
};

export default function BigPoppasPage() {
  const { elite, flavors, tagline, facebook } = bigPoppa;
  return (
    <>
      <div className="brick overflow-hidden">
        <Mixtapes flavors={flavors} first="Bomb Pop">
          <div className="text-center">
            <h1>
              <PoppasLogo eager />
            </h1>
            <p className="bp-marker bp-marker-lime mt-5 text-2xl lg:text-[1.7rem]">{tagline}</p>
          </div>
        </Mixtapes>
        <div className="relative">
          <i aria-hidden="true" className="spray spray-blue" />
          <i aria-hidden="true" className="spray spray-red" />
          <div className="relative container mx-auto px-4 pt-16 pb-24 text-center lg:pt-24 lg:pb-32">
            <h2 className="popcorn-letters">
              <span>Popped fresh,</span> <span>bagged by hand</span>
            </h2>
          </div>
        </div>
      </div>

      <section className="brick relative">
        <i aria-hidden="true" className="pipe-shelf" />
        <Image src="/popcorn2.webp" alt="Bags of Big Poppa’s kettle corn on pipe shelves, with cassette tapes on the wall beside them" width={2048} height={1536} sizes="100vw" className="h-105 w-full object-cover object-[44%_40%] lg:h-175" />
        <div className="container mx-auto flex justify-end px-4 pt-7 pb-32 lg:absolute lg:inset-x-0 lg:bottom-36 lg:py-0">
          <div className="bp-panel w-full p-7 sm:w-auto">
            <h2 className="bp-title text-4xl leading-none">Get it at Soady Poppers</h2>
            <p className="mt-3 mb-5">
              {shop.address}, {shop.town}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button look="neon" href="/visit">
                Hours & directions
              </Button>
              <Button look="neonLine" href={facebook}>
                Facebook
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="brick relative">
        <PaintEdge />
        <div className="room container mx-auto grid items-center gap-14 lg:grid-cols-2">
          <div className="relative mx-auto w-[88%] max-w-110">
            <Image src="/elite-eats.webp" alt="Elite Eats popcorn in kraft bags with black and gold labels" width={1536} height={2048} sizes="(min-width: 1024px) 440px, 88vw" className="h-100 w-full object-cover lg:h-130" />
            <span className="pine -inset-x-5 -bottom-5.5 lg:-inset-x-9" />
          </div>
          <div className="text-center lg:text-left">
            <div className="mx-auto w-54 -rotate-4 lg:mx-0">
              <Tape flavor={elite} />
            </div>
            <h2 className="bp-title bp-title-gold mt-6 mb-3 text-7xl leading-none">{elite.name}</h2>
            <p className="mx-auto max-w-110 text-xl lg:mx-0">{elite.desc}</p>
          </div>
        </div>
      </section>
    </>
  );
}
