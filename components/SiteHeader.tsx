import Link from "next/link";
import BrandLogo from "./BrandLogo";
import MobileMenu from "./MobileMenu";
import "./site-header.css";

const links = [
  ["Stay", "/#stays"], ["Experiences", "/experiences"],
  ["Locations", "/locations"], ["Concierge", "/concierge"], ["About", "/about"],
] as const;

export default function SiteHeader() {
  return <header className="site-header inner-header">
    <Link className="brand" href="/" aria-label="Gold Coast Accom home"><BrandLogo priority /></Link>
    <nav className="main-nav" aria-label="Main navigation">
      {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      <Link className="nav-cta" href="/#stays">Search stays</Link>
    </nav>
    <MobileMenu links={links} />
  </header>;
}
