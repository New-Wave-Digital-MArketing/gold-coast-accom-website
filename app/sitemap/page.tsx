import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import { productionIndexablePaths } from "../../next.config";

export const metadata: Metadata = { title: "Sitemap | Gold Coast Accom", description: "Find accommodation, locations and guest planning guides on Gold Coast Accom.", alternates: { canonical: "https://goldcoast-accom.com.au/sitemap" } };
export default function SitemapPage() {
  return <><SiteHeader /><main className="policy-layout"><aside><h1>Explore Gold Coast Accom</h1><p>Find your stay and plan your visit.</p></aside><nav aria-label="Website pages"><ul>{productionIndexablePaths.filter((path) => path !== "/sitemap").map((path) => <li key={path}><Link href={path}>{path === "/" ? "Home" : path.slice(1).replaceAll("/", " · ").replaceAll("-", " ")}</Link></li>)}</ul></nav></main><SiteFooter /></>;
}
