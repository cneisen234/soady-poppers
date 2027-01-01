import type { Metadata, Viewport } from "next";
import { Bangers, Fredoka, Nunito_Sans, Pacifico, Patrick_Hand, Permanent_Marker, Tilt_Neon } from "next/font/google";
import { connection } from "next/server";
import Script from "next/script";
import Footer from "@/components/Footer";
import Navigation from "@/components/Navigation";
import OrderBar from "@/components/OrderBar";
import { COLORS } from "@/lib/colors";
import { getSiteNav } from "@/lib/pilot-light";
import { RECAPTCHA_SITE_KEY } from "@/lib/recaptcha-client";
import { getSettings } from "@/lib/shop";
import { shop, SITE_URL } from "@/lib/soady-poppers";
import "./globals.css";

const pacifico = Pacifico({ weight: "400", subsets: ["latin"], variable: "--font-pacifico" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });
const nunito = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito" });
// The neon sign, and the writing on the cups' stickers.
const neon = Tilt_Neon({ subsets: ["latin"], variable: "--font-neon" });
const hand = Patrick_Hand({ weight: "400", subsets: ["latin"], variable: "--font-hand" });
// These two are Big Poppa's.
const bangers = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-bangers" });
const marker = Permanent_Marker({ weight: "400", subsets: ["latin"], variable: "--font-marker" });
const fonts = [pacifico, fredoka, nunito, neon, hand, bangers, marker].map((font) => font.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${shop.fullName} — Dirty Sodas, Lemonade & Kettle Corn | Fairview, MI`, template: `%s | ${shop.name}` },
  description:
    "Soady Poppers is a family-run soda pop shop in Fairview, Michigan — hand-crafted dirty sodas, fresh-squeezed lemonade, energy refreshers and Big Poppa's gourmet kettle corn. Made fresh at the counter — come on in!",
  applicationName: shop.name,
  appleWebApp: { title: shop.name },
  openGraph: { siteName: shop.name, type: "website" },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: COLORS.pink };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Every page is made when it's asked for: one made at deploy would keep that day's hours and menu links.
  await connection();
  const [hours, nav] = await Promise.all([
    getSettings().then(
      (settings) => settings.hours,
      (err) => {
        console.error("[layout] The hours couldn't be read:", err);
        return null;
      },
    ),
    getSiteNav([
      { href: "/", label: "Home" },
      { href: "/menu", label: "Menu" },
      { href: "/order", label: "Order", addon: "ecommerce" },
      { href: "/big-poppas", label: "Big Poppa's" },
      { href: "/about", label: "Our Story" },
      { href: "/visit", label: "Visit" },
    ]),
  ]);
  const canOrder = nav.links.some((l) => l.href === "/order");
  return (
    <html lang="en" className={`${fonts} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Navigation hours={hours} links={nav.links} canOrder={canOrder} />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <Footer hours={hours} columns={nav.footer} />
        {canOrder && <OrderBar />}
        {RECAPTCHA_SITE_KEY && <Script src={`https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
