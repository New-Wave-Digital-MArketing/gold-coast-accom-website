import type { Metadata } from "next";
import SiteHeader from "../../components/SiteHeader";import SiteFooter from "../../components/SiteFooter";import EnquiryForm from "../../components/EnquiryForm";
export const metadata: Metadata = {
  title: "Contact Gold Coast Accom",
  description: "Contact our Gold Coast accommodation team about stays, local experiences and existing bookings.",
  alternates: { canonical: "https://goldcoast-accom.com.au/contact" },
};

export default function ContactPage(){return <main><SiteHeader/><section className="contact-layout"><div className="contact-copy"><p className="script teal">We’re here to help.</p><h1>Let’s plan your<br/>Gold Coast stay.</h1><p>Questions about a property, neighbourhood, experience or upcoming booking? Send us the details and the right person will come back to you.</p><div className="contact-details"><p><span>Email</span><a href="mailto:admin@abmgc.com.au">admin@abmgc.com.au</a></p><p><span>Location</span>Gold Coast, Queensland</p><p><span>Guest support</span>Available around confirmed stays</p></div></div><div className="contact-form-card"><p className="eyebrow">General enquiry</p><EnquiryForm subject="General website enquiry"/></div></section><SiteFooter/></main>}
