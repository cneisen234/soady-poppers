// Every public page. Pilot Light reads these as what Lena knows.

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/soady-poppers";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/menu", "/order", "/big-poppas", "/about", "/visit"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
