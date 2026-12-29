import type { NextConfig } from "next";

/** The local one while this runs in development, the live one everywhere else. */
const PILOT_LIGHT = process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://pilotlight.kindlingdigital.org";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // UploadThing, where Pilot Light keeps the shop's photos.
    remotePatterns: [
      { protocol: "https", hostname: "*.ufs.sh", pathname: "/f/**" },
      { protocol: "https", hostname: "utfs.io", pathname: "/f/**" },
    ],
  },
  // The shop is run from Pilot Light, and old bookmarks of its admin pages go there.
  redirects: async () => [{ source: "/admin/:path*", destination: PILOT_LIGHT, permanent: true }],
};

export default nextConfig;
