import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "./SiteHeader";
import LandingFooter from "./LandingFooter";
import type { PropertyPageData } from "../lib/property-pages";
import "./landing-page.css";
import "./property-page.css";

const WIDGET = "https://gold-coast-accommodations.book.psdirectbooking.com/embed/gold-coast-accommodations/widget";

export function propertyMetadata(p: PropertyPageData): Metadata {
  const canonical = `https://goldcoast-accom.com.au/properties/${p.slug}`;
  const description = `${p.name}: ${p.bedrooms}-bedroom ${p.type.toLowerCase()} in ${p.suburb}, sleeps ${p.sleeps}. Book direct with Gold Coast Accom.`;
  return {
    title: `${p.name}, ${p.suburb} | Gold Coast Accom`,
    description,
    alternates: { canonical },
    openGraph: { title: `${p.name}, ${p.suburb}`, description, url: canonical, type: "website", locale: "en_AU", images: [{ url: p.photos[0].src, alt: p.photos[0].alt }] },
  };
}

export default function PropertyDetailPage({ property: p }: { property: PropertyPageData }) {
  const widget = `${WIDGET}?propertyId=${encodeURIComponent(p.propertyStackId)}`;
  const facts = [`${p.bedrooms} bedrooms`, `${p.bathrooms} bathrooms`, `Sleeps ${p.sleeps}`, p.type];
  const enquiry = `mailto:info@abmgc.com.au?subject=${encodeURIComponent(`${p.name} enquiry`)}`;
  const breadcrumb = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://goldcoast-accom.com.au/" },
    { "@type": "ListItem", position: 2, name: "Stays", item: "https://goldcoast-accom.com.au/properties" },
    { "@type": "ListItem", position: 3, name: p.name, item: `https://goldcoast-accom.com.au/properties/${p.slug}` },
  ] };

  return <div className="landing-page property-page">
    <a className="lp-skip-link" href="#main-content">Skip to content</a><SiteHeader />
    <main id="main-content">
      <section className="lp-hero pp-top" aria-labelledby="property-title">
        <nav className="lp-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/properties">Stays</Link><span aria-hidden="true">/</span><span aria-current="page">{p.name}</span></nav>
        <div className="pp-title-row">
          <div>
            <p className="pp-place">{p.suburbHref ? <Link href={p.suburbHref}>{p.suburb}</Link> : p.suburb} · Gold Coast</p>
            <h1 id="property-title">{p.name}</h1>
            <ul className="pp-facts">{facts.map(f => <li key={f}>{f}</li>)}</ul>
          </div>
          <a className="pp-jump" href="#book">Check dates <span aria-hidden="true">↘</span></a>
        </div>
        <div className="pp-gallery">
          {p.photos.slice(0, 5).map((photo, i) => <figure key={photo.src} className={i === 0 ? "pp-photo pp-photo-main" : "pp-photo"}>
            <img src={photo.src} alt={photo.alt} width="1200" height="800" loading={i === 0 ? "eager" : "lazy"} fetchPriority={i === 0 ? "high" : "auto"} />
          </figure>)}
          <a className="pp-all-photos" href={p.hostedUrl} target="_blank" rel="noopener noreferrer">View all {p.photoCount} photos <span className="pb-sr-only">(opens in a new tab)</span></a>
        </div>
      </section>

      <div className="pp-layout lp-section">
        <div className="pp-content">
          <section aria-labelledby="about-title" className="pp-block">
            <p className="lp-label">About this stay</p>
            <h2 id="about-title">{p.headline}</h2>
            <p className="pp-lead">{p.description}</p>
            <ul className="pp-highlights" aria-label="Highlights">{p.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          </section>

          <section aria-labelledby="amenities-title" className="pp-block">
            <p className="lp-label">What&apos;s here</p>
            <h2 id="amenities-title">Everything for an easy stay.</h2>
            <div className="pp-amenities">{p.amenityGroups.map(g => <div key={g.title}><h3>{g.title}</h3><ul>{g.items.map(i => <li key={i}>{i}</li>)}</ul></div>)}</div>
            <a className="pp-inline-link" href={p.hostedUrl} target="_blank" rel="noopener noreferrer">See all {p.amenityCount} amenities ↗</a>
          </section>

          <section aria-labelledby="rules-title" className="pp-block">
            <p className="lp-label">Good to know</p>
            <h2 id="rules-title">House rules.</h2>
            <dl className="pp-rules">
              <div><dt>Check-in</dt><dd>{p.rules.checkIn}</dd></div>
              <div><dt>Check-out</dt><dd>{p.rules.checkOut}</dd></div>
              <div><dt>Minimum stay</dt><dd>{p.rules.minimumStay}</dd></div>
            </dl>
          </section>

          <section aria-labelledby="where-title" className="pp-block">
            <p className="lp-label">Where you&apos;ll be</p>
            <h2 id="where-title">{p.suburb}, Gold Coast.</h2>
            <p className="pp-lead">The exact address is shared after booking.{p.suburbHref && <> Explore <Link href={p.suburbHref}>more about {p.suburb}</Link>.</>}</p>
          </section>
        </div>

        <aside className="pp-booking" id="book" aria-label={`Book ${p.name}`}>
          <div className="pp-booking-inner">
            <iframe src={widget} title={`Book ${p.name}: dates, guests and live rates`} width="100%" height="780" allow="payment" loading="lazy" className="pp-widget" />
            <p className="pp-booking-help">Questions before you book? <a href={enquiry}>Email our local team</a> or call <a href="tel:+61400721439">0400 721 439</a>.</p>
          </div>
        </aside>
      </div>
    </main>
    <LandingFooter />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />
  </div>;
}
