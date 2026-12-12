import type { NextConfig } from "next";

export const canonicalSiteUrl = "https://goldcoast-accom.com.au";

// Explicit is safer than deriving URLs from the demo catalogue or all App Router files.
export const productionIndexablePaths = [
  "/",
  "/about",
  "/contact",
  "/faqs",
  "/concierge",
  "/properties",
  "/locations",
  "/experiences",
  "/beachfront-accommodation-gold-coast",
  "/luxury-accommodation-gold-coast",
  "/corporate-accomodation",
  "/locations/palm-beach",
  "/locations/broadbeach",
  "/locations/burleigh-heads",
  "/accommodation-near-gc-convention-centre",
  "/blog",
  "/ultimate-guide-for-goldcoast-business-trip",
  "/house-keeping",
  "/airport-transfers-and-chauffuer",
  "/services",
  "/nature-based-stays-on-the-gold-coast",
  "/partner-program",
  "/sitemap",
] as const;

const production = process.env.VERCEL_ENV === "production";
const indexablePattern = productionIndexablePaths
  .filter((path) => path !== "/")
  .map((path) => path.slice(1))
  .join("|");

// Ignore publicly served assets and crawler metadata. Newly added pages remain
// noindex until intentionally added to the allowlist and sitemap together.
const productionNoindexPath =
  `/:path((?!(?:${indexablePattern}|robots\\.txt|sitemap\\.xml|favicon\\.svg)/?$|(?:_next|assets|wp-content/uploads)/).+)`;

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90],
  },
    async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=()",
          },
          {
            key: "Content-Security-Policy-Report-Only",
            value: "default-src 'self'; object-src 'none'; base-uri 'self';",
          },
        ],
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: production ? productionNoindexPath : "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },

  async redirects() {
    return [
      { source: "/assets/gca-brand-board.png", destination: "/assets/gca-logo-lockup.webp", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap.rss", destination: "/sitemap.xml", permanent: true },
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/accomodation", destination: "/properties", permanent: true },
      { source: "/gold-coast-experiences", destination: "/experiences", permanent: true },
      { source: "/local-experiences", destination: "/experiences", permanent: true },
      { source: "/accomodation-old", destination: "/properties", permanent: true },
      { source: "/luxury-accommodation-gold-coast-2", destination: "/luxury-accommodation-gold-coast", permanent: true },
      { source: "/affliate-program", destination: "/partner-program", permanent: true },
      { source: "/concierge/housekeeping", destination: "/house-keeping", permanent: true },
      { source: "/concierge/gold-coast-surf-lessons", destination: "/concierge", permanent: true },
      { source: "/hostaway-booking-page", destination: "/properties", permanent: true },
      { source: "/hostaway-search-page", destination: "/properties", permanent: true },
      { source: "/experiences/retro-defender-adventure", destination: "/concierge", permanent: true },
      { source: "/experiences/private-dining", destination: "/concierge", permanent: true },
      {
        source: "/featureslistings/beachfront-luxury",
        destination: "https://booking.goldcoast-accom.com.au/properties/beachfront-luxury",
        permanent: true,
      },
      {
        source: "/featureslistings/elite-penthouse-escape",
        destination: "https://booking.goldcoast-accom.com.au/properties/elite-penthouse-escape",
        permanent: true,
      },
      {
        source: "/panoramic-penthouse",
        destination: "https://booking.goldcoast-accom.com.au/properties/panoramic-penthouse-views",
        permanent: true,
      },
      {
        source: "/featureslistings/panoramic-penthouse-views",
        destination: "https://booking.goldcoast-accom.com.au/properties/panoramic-penthouse-views",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
