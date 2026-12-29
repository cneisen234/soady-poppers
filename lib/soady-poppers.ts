// The shop's own facts, from its menu boards, hours flyer, cups and Facebook page. The menu, prices and hours are in the
// database, run from Pilot Light.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.soadypoppers.com").replace(/\/+$/, "");

/** Fairview, Michigan. */
export const TIME_ZONE = "America/Detroit";

export const shop = {
  name: "Soady Poppers",
  fullName: "Soady Poppers Soda Pop Shop",
  town: "Fairview, Michigan",
  townShort: "Fairview, MI",
  address: "2051 E Miller Rd",
  cityStateZip: "Fairview, MI 48621",
  blurb:
    "A family-run soda pop shop in Fairview, Michigan — hand-crafted dirty sodas, fresh-squeezed lemonade, energy refreshers and Big Poppa's gourmet kettle corn. Made fresh at the counter. Come on in!",
  // The drink menu's number.
  phone: "(989) 889-9488",
  phoneHref: "tel:+19898899488",
  facebook: "https://www.facebook.com/soadypoppers/",
  // The name before the address, so Google's pin says "Soady Poppers".
  mapsHref: "https://www.google.com/maps/search/?api=1&query=Soady+Poppers,+2051+E+Miller+Rd,+Fairview,+MI+48621",
  mapsEmbed: "https://www.google.com/maps?q=Soady+Poppers,+2051+E+Miller+Rd,+Fairview,+MI+48621&output=embed",
} as const;
