import type { Metadata } from "next";
import { KettleCornBand } from "@/components/BigPoppa";
import { Mascot } from "@/components/Brand";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Pill } from "@/components/Choices";
import JumpBox from "@/components/JumpBox";
import { Actions, Section } from "@/components/Page";
import { PageHead } from "@/components/PageHead";
import Title, { Script } from "@/components/Title";
import { type Accent, type MenuSection, menuSections, MORE_DRINKS, POPCORN_SECTION, TOP_SELLER } from "@/lib/menu";
import { formatShort } from "@/lib/money";
import type { Product, Shop, Variation } from "@/lib/pricing";
import { getShop } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Menu — Dirty Sodas, Lemonade, Energy & Kettle Corn",
  description:
    "The full Soady Poppers menu: dirty sodas, fresh-squeezed lemonade, Main Character energy refreshers, Fizzy Fix sparkling waters, iced & chai lattes, and Big Poppa's gourmet kettle corn. Made fresh in Fairview, MI.",
};

const COLORS: Record<Accent, string> = { pink: "text-rose-ink", teal: "text-teal-deep", lemon: "text-lemon-ink", magenta: "text-magenta-deep", pine: "text-pine" };
const SHADES = { pink: "pink", teal: "teal", lemon: "lemon", magenta: "pink", pine: "pink" } as const;
const GRIDS = ["", "sm:grid-cols-1", "md:grid-cols-2", "md:grid-cols-2 lg:grid-cols-3"];

type Tier = { label: string; detail?: string; price: string };
type Group = { category: string; accent: Accent; drinks: Product[] };
type Part = Omit<MenuSection, "groups"> & { groups: Group[] };

/** Every drink the shop has is in one of these, whatever categories it makes in Pilot Light. */
function partsOf({ products, categories }: Shop): Part[] {
  const categoryOf = (p: Product) => categories.find((c) => c.id === p.categoryId)?.name ?? MORE_DRINKS;
  const planned = menuSections.flatMap((s) => s.groups.map((g) => g.category));
  const others = new Set([...categories.map((c) => c.name), MORE_DRINKS].filter((name) => !planned.includes(name)));
  const more: MenuSection = { id: "more", label: "More", title: MORE_DRINKS, onPaper: true, groups: [...others].map((category) => ({ category, accent: "teal" })) };
  return [...menuSections, more]
    .map((s) => ({ ...s, groups: s.groups.map((g) => ({ ...g, drinks: products.filter((p) => categoryOf(p) === g.category) })).filter((g) => g.drinks.length) }))
    .filter((s) => s.groups.length);
}

/** The menu shows what a size always costs; a sale shows where it's ordered. */
const usual = (v: Variation) => formatShort(v.priceCents + (v.sale?.offCents ?? 0));

/** What a part's drinks cost: by size when that's the same for all of them, otherwise by kind ("Classic", "Flavored"). */
function tiersOf(groups: Group[]): Tier[] {
  const kinds = groups.flatMap(({ category, drinks: [first] }) => (first?.variations.length ? [{ category, sizes: first.variations }] : []));
  if (!kinds.length) return [];
  const isSame = new Set(kinds.map((k) => k.sizes.map((v) => `${v.name}:${usual(v)}`).join())).size === 1;
  if (isSame) {
    return kinds[0].sizes.map((v) => {
      const [label, ...detail] = v.name.split(" · ");
      return { label, detail: detail.join(" · "), price: usual(v) };
    });
  }
  return kinds.map(({ category, sizes: [v] }) => ({ label: category.replace(/ Lemonade$/, ""), detail: v.name, price: usual(v) }));
}

export default async function MenuPage() {
  const shop = await getShop();
  const drinkParts = partsOf(shop);
  const parts = [...drinkParts, POPCORN_SECTION];
  return (
    <>
      <PageHead
        wash="lemon"
        badge="Made fresh to order"
        title={
          <>
            The <Script>Menu</Script>
          </>
        }
      >
        <div className="mt-6">
          <Actions middle>
            <Button href="/order">Order Online</Button>
            <Button look="line" href="/visit">
              Hours & Directions
            </Button>
          </Actions>
        </div>
      </PageHead>

      <div className="glass sticky top-18 z-30 border-b border-border">
        <nav aria-label="Menu sections" className="container mx-auto px-4 py-3">
          <ul className="no-scrollbar hidden gap-2 overflow-x-auto sm:flex">
            {parts.map((p) => (
              <li key={p.id}>
                <Pill href={`#${p.id}`}>{p.label}</Pill>
              </li>
            ))}
          </ul>
          <div className="sm:hidden">
            <JumpBox parts={parts.map(({ id, label }) => ({ id, label }))} />
          </div>
        </nav>
      </div>

      <div className="container mx-auto px-4 pt-12">
        <div className="callout flex flex-col items-center gap-6 p-6 text-center md:flex-row md:p-8 md:text-left">
          <Mascot className="size-24 border-charcoal" />
          <div>
            <p className="eyebrow mb-1">Our #1 seller</p>
            <Title as="h2" look="callout">
              <Script>{TOP_SELLER.name}</Script>
            </Title>
            <p className="mt-1 font-semibold">{shop.products.find((p) => p.name === TOP_SELLER.name)?.description ?? TOP_SELLER.desc}</p>
          </div>
        </div>
      </div>

      {drinkParts.map(({ groups, ...section }) => (
        <Section key={section.id} id={section.id} room="menu" ground={section.onPaper ? "paper" : "cream"}>
          <div className="mb-8">
            {section.eyebrow && <p className="eyebrow mb-2">{section.eyebrow}</p>}
            <Title as="h2" look="section">
              {section.title}
            </Title>
            <ul className="mt-4 flex flex-wrap gap-2">
              {tiersOf(groups).map((t) => (
                <li key={`${t.label} ${t.detail}`} className="tier">
                  <strong className="font-display">{t.label}</strong>
                  {t.detail && <span className="text-xs text-stone">{t.detail}</span>}
                  <span className="font-display font-bold text-magenta-deep">{t.price}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={`grid gap-6 ${GRIDS[Math.min(groups.length, 3)]}`}>
            {groups.map(({ category, accent, drinks }) => (
              <Card key={category} shade={SHADES[accent]} className="p-6">
                <div className={COLORS[accent]}>
                  <Title as="h3" look="part">
                    {category}
                  </Title>
                </div>
                <ul className={`mt-4 grid gap-x-8 gap-y-3.5 ${groups.length === 1 ? "sm:grid-cols-2" : ""}`}>
                  {drinks.map((d) => (
                    <li key={d.id}>
                      <p className={`font-display font-bold ${COLORS[accent]}`}>{d.name}</p>
                      {d.description && <p className="text-sm leading-snug text-ash">{d.description}</p>}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
          {section.note && <p className="mt-6 text-center text-sm text-stone italic">{section.note}</p>}
        </Section>
      ))}

      <Section>
        <div className="on-teal rounded-(--radius-photo) p-8 text-center text-bone">
          <Title as="h2" look="callout">
            Ready for a pop?
          </Title>
          <div className="mt-6">
            <Actions middle>
              <Button href="/order">Order Online</Button>
              <Button look="cream" href="/visit">
                Hours & Directions
              </Button>
            </Actions>
          </div>
        </div>
      </Section>

      <KettleCornBand
        id={POPCORN_SECTION.id}
        label="Also from the shop"
        drips="pink"
        splats={[
          ["lime", "top-[18%] left-[5%] w-28 rotate-200 opacity-65"],
          ["yellow", "right-[5%] bottom-[12%] w-32 -rotate-30 opacity-60"],
          ["cyan", "top-[52%] left-[22%] w-20 rotate-45 opacity-35"],
        ]}
        photo={{ src: "/popcorn2.webp", alt: "Big Poppa's flavor lineup on the shop shelf", width: 2048, height: 1536 }}
        tilted={2}
        button="See All the Flavors"
      />
    </>
  );
}
