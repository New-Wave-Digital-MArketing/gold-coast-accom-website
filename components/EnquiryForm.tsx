"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type Status = "idle" | "sending" | "success" | "error";

export default function EnquiryForm({
  subject = "General website enquiry",
  compact = false,
}: {
  subject?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, subject, pageUrl: window.location.href, referrer: document.referrer }),
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") return <div className="enquiry-success" role="status"><span aria-hidden="true">✓</span><h3>Thanks for getting in touch.</h3><p>Your enquiry has been sent to our team. We’ll reply using the contact details you provided.</p><button className="text-link" type="button" onClick={() => setStatus("idle")}>Send another enquiry</button></div>;

  return (
    <form className={compact ? "enquiry-form compact" : "enquiry-form"} onSubmit={handleSubmit}>
      <label><span>Name *</span><input name="name" autoComplete="name" required maxLength={120} /></label>
      <label><span>Email *</span><input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label><span>Phone *</span><input name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
      <label><span>Guests</span><input name="guests" type="number" min="1" max="50" inputMode="numeric" /></label>
      <label><span>Check-in</span><input name="checkIn" type="date" /></label>
      <label><span>Check-out</span><input name="checkOut" type="date" /></label>
      <label className="full"><span>How can we help? *</span><textarea name="message" rows={5} required maxLength={3000} placeholder="Tell us about the property, dates or experience you have in mind." /></label>
      <div className="enquiry-honeypot" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="enquiry-consent full"><input name="consent" type="checkbox" value="yes" required /><span>I agree that Gold Coast Accom can use these details to respond to my enquiry. See the <Link href="/privacy">privacy policy</Link>.</span></label>
      {status === "error" && <p className="enquiry-error full" role="alert">We couldn’t send your enquiry. Please try again or email <a href="mailto:admin@abmgc.com.au">admin@abmgc.com.au</a>.</p>}
      <button className="button secondary full" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}</button>
      <small className="full">Prefer to talk? Call <a href="tel:+61482070149">0482 070 149</a>.</small>
    </form>
  );
}
