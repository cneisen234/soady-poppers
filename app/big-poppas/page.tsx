import type { Metadata } from "next";
import Image from "next/image";
import { Flyer, Glow, Spray, Stickers, Throw, Wall, WallTitle } from "@/components/BigPoppa";
import { Button } from "@/components/Button";
import { bigPoppa } from "@/lib/big-poppa";
import { shop } from "@/lib/soady-poppers";

export const metadata: Metadata = {
  title: { absolute: "Big Poppa's Kettle Corn — Fresh Batch, Big Flavor | Soady Poppers, Fairview MI" },
  description:
    "Big Poppa's Kettle Corn — Soady Poppers' popcorn sub-brand. Fresh-batch, hand-bagged kettle corn with an attitude: Original Kettle, Caramel Apple, Choco Cherry, Big Apple and the premium Elite Eats collection. Popped fresh in Fairview, Michigan.",
};

const HALF = "(min-width: 1024px) 50vw, 100vw";
const QUARTER = "(min-width: 1024px) 25vw, 50vw";
const WALL_PHOTOS = [
  { src: "/popcorn2.webp", alt: "Big Poppa's flavor lineup on the shop shelf", width: 2048, height: 1536, sizes: HALF, tilted: -2, shape: "aspect-4/3 lg:aspect-16/10", className: "col-span-2" },
  { src: "/popcorn1.webp", alt: "Hand-bagged kettle corn stacked on the brick shelf", width: 2048, height: 1536, sizes: HALF, tilted: 2, shape: "aspect-4/3", className: "lg:col-span-2" },
  { src: "/popcorn3.webp", alt: "Close-up of green caramel-apple kettle corn", width: 1536, height: 2048, sizes: QUARTER, tilted: -3, shape: "aspect-square", className: "mt-2" },
  { src: "/popcorn4.webp", alt: "Close-up of electric-blue candied kettle corn", width: 1320, height: 1914, sizes: QUARTER, tilted: 3, shape: "aspect-square", className: "mt-2" },
  { src: "/popcorn5.webp", alt: "Close-up of deep-red cherry kettle corn", width: 1536, height: 2048, sizes: QUARTER, tilted: 2, shape: "aspect-square", className: "mt-2" },
  { src: "/popcorn6.webp", alt: "Close-up of red, white and blue Bomb Pop kettle corn", width: 1820, height: 2048, sizes: QUARTER, tilted: -2, shape: "aspect-square", className: "mt-2" },
];

export default function BigPoppasPage() {
  const { elite } = bigPoppa;
  return (
    <div className="bp-scope">
      <Wall
        ground="brick"
        overspray="opacity-90"
        splats={[
          ["pink", "top-[12%] right-[7%] w-40 rotate-12 opacity-80"],
          ["cyan", "bottom-[14%] left-[4%] w-28 -rotate-12 opacity-70"],
          ["lime", "top-[30%] left-[9%] w-24 rotate-200 opacity-70"],
          ["yellow", "right-[12%] bottom-[24%] w-32 -rotate-45 opacity-70"],
        ]}
        behind={
          <>
            <Glow neon="pink" at="-top-24 -left-24 size-105" />
            <Glow neon="cyan" at="top-1/3 -right-28 size-115" />
            <div className="bp-dusk" />
          </>
        }
      >
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <h1 className="mt-6 flex flex-col items-center gap-2 lg:items-start">
              <Throw look="name" neon="cyan" behind="purple">
                Big Poppa’s
              </Throw>
              <Throw look="under" neon="pink" behind="lime">
                Kettle Corn
              </Throw>
            </h1>
            <p className="bp-tag bp-tag-lime mt-6 text-2xl md:text-3xl">{bigPoppa.tagline}</p>
            <div className="mt-12 flex flex-col items-center gap-3 sm:flex-row">
              <div className="relative">
                <Button look="neon" href="#flavors">
                  See the Flavors
                </Button>
                <Spray what="arrow" neon="lime" at="absolute -top-8 -right-14 hidden w-14 rotate-8 sm:block" />
              </div>
              <Button look="neonLine" href="/visit">
                Find Us at the Shop
              </Button>
            </div>
          </div>
          <div className="relative flex justify-center">
            <Glow soft neon="pink" strong={0.55} at="size-75 md:size-100" />
            <div className="relative">
              <Image src="/poppas-logo.webp" alt="Big Poppa's Kettle Corn neon graffiti logo" width={500} height={500} sizes="(min-width: 768px) 384px, 256px" loading="eager" className="bp-logo size-64 rounded-full object-contain md:size-96" />
            </div>
          </div>
        </div>
      </Wall>

      <Wall
        id="flavors"
        ground="concrete"
        overspray="opacity-60"
        drips="pink"
        splats={[
          ["lime", "top-[30%] -right-6 w-40 rotate-45 opacity-40"],
          ["purple", "top-[62%] -left-8 w-32 -rotate-20 opacity-35"],
          ["yellow", "right-[14%] bottom-[6%] w-24 rotate-160 opacity-35"],
          ["cyan", "top-[8%] left-[38%] w-20 rotate-80 opacity-25"],
        ]}
      >
        <div className="text-center">
          <WallTitle label="The Lineup" neon="lime" look="big" behind="pink">
            Pick Your Bag
          </WallTitle>
          <div className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-3.5 md:gap-5">
            <Stickers flavors={[...bigPoppa.flavors, { name: elite.name, color: "gold" }]} />
          </div>
        </div>
      </Wall>

      <Wall
        ground="brick"
        dim
        drips="cyan"
        splats={[
          ["pink", "top-[26%] -left-8 w-36 rotate-70 opacity-30"],
          ["yellow", "right-[3%] bottom-[8%] w-28 -rotate-15 opacity-30"],
        ]}
      >
        <div className="mb-14 text-center">
          <WallTitle label="Straight From The Kettle" neon="cyan" beside={<Spray what="cassette" neon="cyan" at="w-12 opacity-80" />} look="long" behind="pink">
            Popped Fresh, Bagged By Hand
          </WallTitle>
        </div>
        <div className="grid grid-cols-2 items-start gap-5 lg:grid-cols-4">
          {WALL_PHOTOS.map((photo) => (
            <Flyer key={photo.src} {...photo} />
          ))}
        </div>
      </Wall>

      <Wall
        ground="gold"
        drips="gold"
        splats={[
          ["gold", "top-[20%] left-[4%] w-28 rotate-120 opacity-25"],
          ["yellow", "right-[6%] bottom-[12%] w-24 -rotate-40 opacity-20"],
        ]}
      >
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <Spray what="crown" neon="gold" at="mb-9 w-14" />
            <h2>
              <Throw look="elite" behind="dark">
                {elite.name}
              </Throw>
            </h2>
            <p className="bp-tag bp-tag-gold mt-4 text-xl md:text-2xl">{elite.tagline}</p>
            <p className="bp-words mt-5 mb-8 max-w-md md:text-lg">{elite.desc}</p>
            <Button look="gold" href="/visit">
              Grab a Bag In-Store
            </Button>
          </div>
          <div className="relative order-1 mx-auto w-full max-w-sm lg:order-2">
            <Spray what="star" neon="gold" at="absolute -top-5 -left-4 z-10 w-8" />
            <div className="bp-gold-line absolute -inset-3 rotate-2 rounded-[1.75rem]" />
            <Image
              src="/elite-eats.webp"
              alt="Big Poppa's Elite Eats premium popcorn collection in kraft bags with black-and-gold labels"
              width={1536}
              height={2048}
              sizes="(min-width: 416px) 384px, 92vw"
              className="bp-gold-photo relative w-full -rotate-1 object-cover"
            />
          </div>
        </div>
      </Wall>

      <Wall
        ground="concrete"
        overspray="opacity-70"
        drips="lime"
        splats={[
          ["cyan", "top-[22%] left-[8%] w-24 -rotate-12 opacity-50"],
          ["pink", "right-[10%] bottom-[16%] w-28 rotate-12 opacity-50"],
          ["yellow", "top-[30%] right-[14%] w-20 rotate-200 opacity-40"],
        ]}
        behind={<Glow neon="pink" strong={0.4} at="-bottom-24 left-1/3 h-75 w-115" />}
      >
        <div className="text-center">
          <WallTitle label="Now Popping" neon="lime" look="big" behind="cyan">
            Get It At Soady Poppers
          </WallTitle>
          <p className="bp-words mx-auto mt-6 max-w-xl md:text-lg">
            Big Poppa’s is popped fresh and hand-bagged at the Soady Poppers shop in {shop.town}. Swing by, grab a bag, and see which flavor’s dropping today.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button look="neon" href="/visit">
              Hours & Directions
            </Button>
            <Button look="neonLine" href={bigPoppa.facebook}>
              Follow Us on Facebook
            </Button>
          </div>
          <p className="bp-tag bp-tag-pink mt-10 text-2xl">{bigPoppa.tagline}</p>
        </div>
      </Wall>
    </div>
  );
}
