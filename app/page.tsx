import Link from "next/link";
import { Badge } from "@/components/Badge";
import { KettleCornBand } from "@/components/BigPoppa";
import { Mascot } from "@/components/Brand";
import { Button } from "@/components/Button";
import { Card, cardLook, cardShade } from "@/components/Card";
import Icon from "@/components/Icon";
import OpenSign from "@/components/OpenSign";
import OpenStatus from "@/components/OpenStatus";
import { Actions, Section } from "@/components/Page";
import { SectionHead } from "@/components/PageHead";
import Photo from "@/components/Photo";
import Sparkle from "@/components/Sparkle";
import Title, { Script } from "@/components/Title";
import { TOP_SELLER } from "@/lib/menu";
import { getSettings } from "@/lib/shop";
import { shop } from "@/lib/soady-poppers";

const KINDS = [
  { href: "/menu#dirty-soda", label: "Dirty Sodas", blurb: "Your pop, loaded with syrups, cream & cold foam.", color: "text-magenta-deep", emoji: "🥤" },
  { href: "/menu#lemonade", label: "Fresh Lemonade", blurb: "Squeezed to order — classic, flavored or dirty.", color: "text-lemon-ink", emoji: "🍋" },
  { href: "/menu#energy", label: "Energy & Fizzy", blurb: "Main-character energy and sparkling refreshers.", color: "text-teal-deep", emoji: "⚡" },
  { href: "/big-poppas", label: "Kettle Corn", blurb: "Big Poppa's, popped fresh and hand-bagged.", color: "text-rose-ink", emoji: "🍿" },
];

const FAVORITES = [
  { name: "Pretty in Pink", desc: "Strawberry · Cupcake · White Chocolate · Cold Foam", tag: "Dirty Soda" },
  { name: "Tropic Like It’s Hot", desc: "Pineapple · Coconut · Passion Fruit · Coconut Cream", tag: "Lemonade" },
  { name: "Blue Lightning Pop", desc: "Blue Razz · Lime · Cotton Candy · Cold Foam", tag: "Energy" },
  { name: "Bedrock Baddie", desc: "Strawberry · White Choc Drizzle · Cream · Cereal Topping", tag: "Dirty Soda" },
  { name: "Mango Tango", desc: "Mango · Tangerine · Lime · Kiwi · Cold Foam", tag: "Fizzy Fix" },
  { name: "Love You Cherry Much", desc: "Cherry · Vanilla · Cold Foam", tag: "Dirty Soda" },
];

export default async function Home() {
  const { hours } = await getSettings();
  return (
    <>
      <section className="dots dots-pink dots-home">
        <Sparkle className="top-16 left-[12%] text-2xl text-magenta" />
        <Sparkle className="top-40 right-[16%] text-lg text-magenta [animation-delay:1s]" />
        <Sparkle className="bottom-24 left-[22%] text-xl text-magenta [animation-delay:2s]" />
        <div className="relative container mx-auto grid items-center gap-10 px-4 py-16 md:py-24 lg:grid-cols-2">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="fade-in-up">
              <Badge dot>{shop.townShort}</Badge>
            </div>
            <h1 className="fade-in-up stagger-1 mt-5">
              <span className="wordmark block text-5xl md:text-7xl">{shop.name}</span>
              <span className="mt-2 block text-lg font-bold tracking-[0.28em] text-teal-deep uppercase md:text-xl">Soda Pop Shop</span>
            </h1>
            <p className="fade-in-up stagger-2 mt-6 max-w-md text-lg text-ash md:text-xl">
              Hand-crafted <strong className="text-magenta-ink">dirty sodas</strong>, fresh-squeezed <strong className="text-lemon-ink">lemonade</strong> & Big Poppa&apos;s{" "}
              <strong className="text-rose-ink">gourmet kettle corn</strong>. Made fresh, made fun.
            </p>
            <div className="fade-in-up stagger-3 mt-8 w-full">
              <div className="flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <Button href="/menu">See the Menu</Button>
                <Button look="line" href="/visit">
                  Visit the Shop
                </Button>
              </div>
            </div>
            <div className="fade-in-up stagger-4 mt-6">
              <OpenStatus hours={hours} />
            </div>
          </div>

          <div className="fade-in-up stagger-2">
            <div className="relative mx-auto max-w-sm">
              <div className="absolute -inset-3 -rotate-2 rounded-4xl border-2 border-charcoal bg-lemon-soft" />
              <Photo look="big" eager src="/drink.webp" alt="A Soady Poppers layered lemonade in a logo cup" width={1080} height={1440} sizes="(min-width: 416px) 384px, 92vw" className="relative rotate-1" />
              <Mascot eager alt="Soady Poppers mascot" className="absolute -top-6 -right-4 size-24 border-charcoal shadow-(--shadow)" />
              <div className="absolute -top-4 -left-4 z-20 origin-top-left scale-90">
                <OpenSign hours={hours} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Section>
        <SectionHead>What are we sippin’ today?</SectionHead>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {KINDS.map((k, i) => (
            <Link key={k.label} href={k.href} className={`${cardLook({ shade: cardShade(i) })} group flex flex-col items-start p-6`}>
              <span aria-hidden="true" className="mb-3 text-4xl">
                {k.emoji}
              </span>
              <span className={`mb-1 ${k.color}`}>
                <Title as="h3" look="part">
                  {k.label}
                </Title>
              </span>
              <span className="text-sm leading-relaxed text-ash">{k.blurb}</span>
              <span className="mt-4 inline-flex items-center gap-1 font-display text-sm font-bold">
                See it
                <span className="transition-transform group-hover:translate-x-0.5">
                  <Icon name="arrow" size={14} />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section ground="glow">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <p className="eyebrow mb-3">Our #1 seller</p>
            <Title as="h2" look="call">
              <Script color="light">{TOP_SELLER.name}</Script>
            </Title>
            <p className="mt-4 mb-10 text-lg">{TOP_SELLER.desc}</p>
            <Actions>
              <Button href="/menu">Explore the Menu</Button>
              <Button look="cream" href="/visit">
                Visit the Shop
              </Button>
            </Actions>
          </div>
          <Photo look="bone" src="/soady-poppers-banner.webp" alt="Soady Poppers mascot dog in heart sunglasses among lemons and flowers" width={1536} height={1024} sizes="(min-width: 480px) 448px, 92vw" className="order-1 mx-auto max-w-md lg:order-2" />
        </div>
      </Section>

      <Section>
        <SectionHead eyebrow="Crowd pleasers">Fan favorites</SectionHead>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FAVORITES.map((f, i) => (
            <Card key={f.name} shade={cardShade(i)} className="p-6">
              <div className="mb-3">
                <Badge look="teal">{f.tag}</Badge>
              </div>
              <Title as="h3" look="part">
                {f.name}
              </Title>
              <p className="mt-1.5 text-sm leading-relaxed text-ash">{f.desc}</p>
            </Card>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Button look="teal" href="/menu">
            See the Full Menu
          </Button>
        </div>
      </Section>

      <KettleCornBand
        label="Home of"
        drips="lime"
        splats={[
          ["pink", "top-[16%] right-[6%] w-32 rotate-12 opacity-70"],
          ["yellow", "bottom-[14%] left-[3%] w-28 -rotate-12 opacity-60"],
          ["cyan", "top-[54%] right-[16%] w-20 rotate-160 opacity-40"],
        ]}
        photo={{ src: "/popcorn6.webp", alt: "Big Poppa's red, white & blue Bomb Pop kettle corn, fresh popped", width: 1820, height: 2048 }}
        photoFirst
        tilted={-2}
        button="Explore Big Poppa’s"
      />

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            <Photo look="smallTeal" src="/owners.webp" alt="The Soady Poppers family" width={2048} height={1536} sizes="(min-width: 1024px) 25vw, 45vw" className="h-full -rotate-2" />
            <Photo look="smallPink" src="/real-soady.webp" alt="The real mascot dog behind Soady Poppers" width={1536} height={2048} sizes="(min-width: 1024px) 25vw, 45vw" className="mt-6 h-full rotate-2" />
          </div>
          <div>
            <p className="eyebrow mb-3">A little family shop</p>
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

      <Section ground="spot">
        <div className="text-center">
          <Title as="h2" look="call">
            Get <Script>poppin’</Script>
          </Title>
          <div className="mt-8">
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
