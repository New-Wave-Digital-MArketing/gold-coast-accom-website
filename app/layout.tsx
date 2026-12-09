import type { Metadata } from "next";
import "./globals.css";
import SiteAnalytics from "../components/SiteAnalytics";

// Read the portal credential before analytics and keep it out of HTTP URLs.
const markupReview = `
(() => {
  if (location.origin !== "https://goldcoast-accom.com.au") return;
  const url = new URL(location.href);
  const prefix = "#nw_review=";
  const storageKey = "nwReviewCode";
  let code;
  try {
    if (url.hash.startsWith(prefix)) {
      code = url.hash.slice(prefix.length);
      url.hash = "";
      history.replaceState(history.state, "", url.href);
      sessionStorage.removeItem(storageKey);
      if (!/^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$/.test(code) || code.length > 4096) return;
      sessionStorage.setItem(storageKey, code);
    } else {
      code = sessionStorage.getItem(storageKey);
    }
  } catch {
    return;
  }
  if (!code) return;

  const mount = () => {
    const widget = document.createElement("script");
    widget.src = "https://portal.newwavedigitalmarketing.com.au/api/website-feedback/widget";
    widget.referrerPolicy = "no-referrer";
    document.body.appendChild(widget);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL("https://goldcoast-accom.com.au"),
  title: "Gold Coast Holiday Accommodation | Gold Coast Accom",
  description: "Boutique Gold Coast stays and memorable local experiences.",
  verification: { google: "puQb-lIsrbYjSyv9pP6xNPHwdxOMo4AwbeOf391Dik4" },
  openGraph: {
    siteName: "Gold Coast Accom", type: "website", locale: "en_AU",
    images: [{ url: "/assets/broadbeach-coast.jpg", alt: "Gold Coast coastline" }],
  },
  icons: {
    icon: [
      { url: "/gca-icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/gca-icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/gca-icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-AU">
      <head><script dangerouslySetInnerHTML={{ __html: markupReview }} />{process.env.NODE_ENV === "development" && <script src="https://mcp.figma.com/mcp/html-to-design/capture.js" async />}<link rel="preload" href="/assets/playlist-script.woff" as="font" type="font/woff" crossOrigin="anonymous" /></head>
      <body>{children}<SiteAnalytics /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": "https://goldcoast-accom.com.au/#organization", name: "Gold Coast Accom", url: "https://goldcoast-accom.com.au/", logo: "https://goldcoast-accom.com.au/assets/gca-logo-header.png", email: "admin@abmgc.com.au", telephone: "+61482070149", address: { "@type": "PostalAddress", streetAddress: "301/2 Mawarra St", addressLocality: "Palm Beach", addressRegion: "QLD", postalCode: "4221", addressCountry: "AU" }, sameAs: ["https://www.instagram.com/goldcoastaccom/"] },
          { "@type": "WebSite", "@id": "https://goldcoast-accom.com.au/#website", name: "Gold Coast Accom", url: "https://goldcoast-accom.com.au/", inLanguage: "en-AU", publisher: { "@id": "https://goldcoast-accom.com.au/#organization" } },
        ],
      }).replace(/</g, "\\u003c") }} /></body>
    </html>
  );
}
