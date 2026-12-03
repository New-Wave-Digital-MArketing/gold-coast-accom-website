import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import { migratedPages, type MigratedSlug } from "../../lib/migrated-pages";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(migratedPages).map((slug) => ({ slug }));
}
function getPage(slug: string) {
  if (!Object.hasOwn(migratedPages, slug)) notFound();
  return migratedPages[slug as MigratedSlug];
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getPage(slug);
  return { title: `${page.title} | Gold Coast Accom`, description: page.description, alternates: { canonical: `https://goldcoast-accom.com.au/${slug}` } };
}
export default async function MigratedPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getPage(slug);
  return <><SiteHeader /><main className="policy-layout">
    <aside><p className="eyebrow">Gold Coast Accom</p><h1>{page.title}</h1><p>{page.description}</p><Link className="button secondary" href="/contact">Talk to our local team</Link></aside>
    <article>{page.sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
      <nav aria-label="Related pages"><h2>Plan your stay</h2><ul>{page.links.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}</ul></nav>
    </article>
  </main><SiteFooter /></>;
}
