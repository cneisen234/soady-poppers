import Link from "next/link";
import type { ReactNode } from "react";
import { type WeekHours, weekRows, yearAtShop } from "@/lib/dates";
import type { SiteFooterColumn } from "@/lib/pilot-light";
import { shop } from "@/lib/soady-poppers";
import { Brand } from "./Brand";
import { TextLink } from "./Button";
import Icon from "./Icon";
import Title from "./Title";

const Column = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <div className="mb-4">
      <Title as="h2" look="column">
        {title}
      </Title>
    </div>
    {children}
  </div>
);

/** `columns`: the header's links. */
export default function Footer({ hours, columns }: { hours: WeekHours | null; columns: SiteFooterColumn[] }) {
  return (
    <footer className="on-teal glow-pink glow-lemon relative mt-auto overflow-hidden text-bone">
      <div className="relative z-10 container mx-auto px-4 py-16 text-sm">
        <div className="mb-12 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Brand />
            <p className="mt-4 max-w-sm leading-relaxed">{shop.blurb}</p>
            <Link href="/big-poppas" className="mt-5 inline-block transition-transform hover:-translate-y-0.5">
              <span className="block font-display text-[0.66rem] font-bold tracking-[0.22em] uppercase">Home of</span>
              <span className="bp-name block font-graffiti text-3xl leading-none">
                <span className="text-lime">Big Poppa’s</span> <span className="text-magenta">Kettle Corn</span>
              </span>
            </Link>
          </div>

          <div className="space-y-8 md:col-span-3">
            {columns.map(({ title, links }, i) => (
              <Column key={title} title={title}>
                <ul className="space-y-2.5">
                  {[...links, ...(i === 0 ? [{ href: shop.facebook, label: "Facebook" }] : [])].map(({ href, label }) => (
                    <li key={href}>
                      <TextLink look="plain" href={href}>
                        {label}
                      </TextLink>
                    </li>
                  ))}
                </ul>
              </Column>
            ))}
          </div>

          <div className="md:col-span-4">
            <Column title="Visit Us">
              <div className="space-y-2.5">
                <p>
                  {shop.address}
                  <br />
                  {shop.cityStateZip}
                </p>
                <p className="font-semibold">
                  <TextLink look="plain" href={shop.phoneHref}>
                    {shop.phone}
                  </TextLink>
                </p>
                <p className="flex items-center gap-1.5 font-semibold text-lemon-soft">
                  <Icon name="facebook" size={16} />
                  <TextLink look="lemon" href={shop.facebook}>
                    Follow us on Facebook
                  </TextLink>
                </p>
                {hours && (
                  <ul className="max-w-60 space-y-1 pt-3 text-[0.82rem]">
                    {weekRows(hours).map((row) => (
                      <li key={row.day} className="flex justify-between">
                        <span>{row.day}</span>
                        <span className={row.hours ? "" : "text-pink-soft"}>{row.hours ?? "Closed"}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Column>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 border-t border-(--bone-edge) pt-8 text-center sm:flex-row sm:justify-between">
          <p>
            © {yearAtShop(new Date())} {shop.fullName}. Made fresh in {shop.town}.
          </p>
          <p className="text-xs">
            Website by{" "}
            <TextLink look="lemon" href="https://www.kindlingdigital.org/">
              Kindling Digital
            </TextLink>
          </p>
        </div>
      </div>
    </footer>
  );
}
