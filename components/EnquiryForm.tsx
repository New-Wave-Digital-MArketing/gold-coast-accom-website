"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";

type Status = "idle" | "sending" | "success" | "error";

function formatDateInput(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftDateInput(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  date.setDate(date.getDate() + days);
  return formatDateInput(date);
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function revealSuccess(node: HTMLElement) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rect = node.getBoundingClientRect();
  const margin = 16;
  const fullyVisible =
    rect.top >= margin &&
    rect.bottom <= window.innerHeight - margin &&
    rect.width > 0 &&
    rect.left >= 0 &&
    rect.right <= window.innerWidth;
  const messageCenter = rect.top + rect.height / 2;
  const offCenter = Math.abs(messageCenter - window.innerHeight / 2) > 48;
  if (!fullyVisible || offCenter) {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    if (reduceMotion) root.style.scrollBehavior = "auto";
    node.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
      block: "center",
      inline: "nearest",
    });
    if (reduceMotion) root.style.scrollBehavior = previous;
  }
  node.focus({ preventScroll: true });
}

export default function EnquiryForm({
  subject = "General website enquiry",
  compact = false,
}: {
  subject?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const sendingRef = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);

  function stampToday(event?: { currentTarget: EventTarget | null }) {
    const value = today || formatDateInput(new Date());
    if (!today) setToday(value);
    const input = event?.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.name === "checkIn") input.min = value;
    if (input.name === "checkOut" && !checkIn) input.min = shiftDateInput(value, 1);
  }

  const checkOutMin = checkIn ? shiftDateInput(checkIn, 1) : today ? shiftDateInput(today, 1) : undefined;

  function handleCheckIn(event: ChangeEvent<HTMLInputElement>) {
    stampToday(event);
    const value = event.currentTarget.value;
    setCheckIn(value);
    const checkOut = event.currentTarget.form?.elements.namedItem("checkOut");
    if (!(checkOut instanceof HTMLInputElement) || !value || !checkOut.value || checkOut.value > value) return;
    checkOut.value = shiftDateInput(value, 1);
  }

  function handleCheckOut(event: ChangeEvent<HTMLInputElement>) {
    const earliest = checkOutMin ?? shiftDateInput(formatDateInput(new Date()), 1);
    stampToday(event);
    const value = event.currentTarget.value;
    if (value && value < earliest) event.currentTarget.value = earliest;
  }

  useIsoLayoutEffect(() => {
    if (status !== "success" || !successRef.current) return;
    revealSuccess(successRef.current);
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    sendingRef.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, subject, pageUrl: window.location.href, referrer: document.referrer }),
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      setCheckIn("");
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      sendingRef.current = false;
    }
  }

  if (status === "success") {
    return (
      <div
        className="enquiry-success"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        tabIndex={-1}
        ref={successRef}
      >
        <span aria-hidden="true">✓</span>
        <h3>Thanks for getting in touch.</h3>
        <p>Your enquiry has been sent to our team. We’ll reply using the contact details you provided.</p>
        <button className="text-link" type="button" onClick={() => setStatus("idle")}>Send another enquiry</button>
      </div>
    );
  }

  return (
    <form className={compact ? "enquiry-form compact" : "enquiry-form"} onSubmit={handleSubmit} aria-busy={status === "sending"}>
      <label><span>Name *</span><input name="name" autoComplete="name" required maxLength={120} /></label>
      <label><span>Email *</span><input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label><span>Phone *</span><input name="phone" type="tel" autoComplete="tel" required maxLength={30} /></label>
      <label><span>Guests</span><input name="guests" type="number" min="1" max="50" inputMode="numeric" /></label>
      <label><span>Check-in</span><input name="checkIn" type="date" min={today || undefined} onFocus={stampToday} onChange={handleCheckIn} /></label>
      <label><span>Check-out</span><input name="checkOut" type="date" min={checkOutMin} onFocus={stampToday} onChange={handleCheckOut} /></label>
      <label className="full"><span>How can we help? *</span><textarea name="message" rows={5} required maxLength={3000} placeholder="Tell us about the property, dates or experience you have in mind." /></label>
      <div className="enquiry-honeypot" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="enquiry-consent full"><input name="consent" type="checkbox" value="yes" required /><span>I agree that Gold Coast Accom can use these details to respond to my enquiry. See the <Link href="/privacy">privacy policy</Link>.</span></label>
      {status === "error" && <p className="enquiry-error full" role="alert">We couldn’t send your enquiry. Please try again or email <a href="mailto:admin@abmgc.com.au">admin@abmgc.com.au</a>.</p>}
      <button className="button secondary full" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}</button>
      <small className="full">Prefer to talk? Call <a href="tel:+61482070149">0482 070 149</a>.</small>
    </form>
  );
}
