import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";

export const metadata: Metadata = { title: "Gold Coast Stay Guides | Gold Coast Accom", description: "Practical guides to planning a Gold Coast business stay or a visit to the Convention Centre.", alternates: { canonical: "https://goldcoast-accom.com.au/blog" } };
export default function BlogPage() {
  return <><SiteHeader /><main className="policy-layout"><aside><p className="eyebrow">Local planning</p><h1>Gold Coast stay guides</h1><p>A little preparation for an easier visit.</p></aside><article>
    <section><h2><Link href="/ultimate-guide-for-goldcoast-business-trip">Planning a business trip to the Gold Coast</Link></h2><p>Choose a practical base and plan your transport, workspace and booking requirements.</p></section>
    <section><h2><Link href="/accommodation-near-gc-convention-centre">Accommodation for Convention Centre events</Link></h2><p>Plan around your event and ask our team about a suitable stay.</p></section>
  </article></main><SiteFooter /></>;
}
