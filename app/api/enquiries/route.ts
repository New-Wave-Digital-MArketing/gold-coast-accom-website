import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const GHL_API = "https://services.leadconnectorhq.com";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  let raw: Record<string, unknown>;
  try {
    const body = await request.text();
    if (body.length > 16_000) return NextResponse.json({ error: "Request too large" }, { status: 413 });
    raw = JSON.parse(body);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid body");
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (field(raw.website, 500)) return NextResponse.json({ ok: true });

  const name = field(raw.name, 120);
  const email = field(raw.email, 254).toLowerCase();
  const phone = field(raw.phone, 30);
  const message = field(raw.message, 3000);
  const subject = field(raw.subject, 120) || "General website enquiry";
  const guests = field(raw.guests, 3);
  const checkIn = field(raw.checkIn, 10);
  const checkOut = field(raw.checkOut, 10);
  if (!name || !EMAIL.test(email) || !/^[+\d][\d\s().-]{6,29}$/.test(phone) || !message || raw.consent !== "yes" ||
      (guests && (!/^\d+$/.test(guests) || Number(guests) < 1 || Number(guests) > 50)) ||
      (checkIn && !/^\d{4}-\d{2}-\d{2}$/.test(checkIn)) ||
      (checkOut && !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) ||
      (checkIn && checkOut && checkOut <= checkIn)) {
    return NextResponse.json({ error: "Check your enquiry details" }, { status: 400 });
  }

  const token = process.env.GHL_LOCATION_TOKEN;
  const locationId = process.env.GHL_LOCATION_ID;
  if (!token || !locationId) {
    console.error("GCA enquiry delivery is not configured");
    return NextResponse.json({ error: "Enquiry service unavailable" }, { status: 503 });
  }

  const headers = { Authorization: `Bearer ${token}`, Version: "v3", "Content-Type": "application/json" };
  try {
    const upsert = await fetch(`${GHL_API}/contacts/upsert`, {
      method: "POST", headers, cache: "no-store", signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ locationId, name, email, phone, country: "AU" }),
    });
    if (!upsert.ok) throw new Error(`GHL contact upsert failed (${upsert.status})`);
    const result = await upsert.json();
    const contactId = result?.contact?.id;
    if (typeof contactId !== "string") throw new Error("GHL contact response missing id");
    if (process.env.VERCEL_ENV === "preview") {
      console.info("GCA preview upsert", { contactId, requestedLocationId: locationId, returnedLocationId: result?.contact?.locationId });
    }

    const tags = await fetch(`${GHL_API}/contacts/${encodeURIComponent(contactId)}/tags`, {
      method: "POST", headers, cache: "no-store", signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ tags: ["source-gca-website"] }),
    });
    if (!tags.ok) throw new Error(`GHL contact tagging failed (${tags.status})`);

    const pageUrl = field(raw.pageUrl, 500);
    const referrer = field(raw.referrer, 500);
    let referringSite = "";
    try {
      const url = new URL(referrer);
      if (url.protocol === "https:" || url.protocol === "http:") referringSite = url.origin;
    } catch { /* Referrer is optional. */ }
    const noteBody = [
      `Website enquiry: ${subject}`, `Message: ${message}`,
      guests && `Guests: ${guests}`, checkIn && `Check-in: ${checkIn}`, checkOut && `Check-out: ${checkOut}`,
      pageUrl.startsWith("https://goldcoast-accom.com.au/") && `Page: ${pageUrl}`,
      referringSite && `Referrer site: ${referringSite}`,
      "Consent: Agreed to contact about this enquiry",
    ].filter(Boolean).join("\n");
    const note = await fetch(`${GHL_API}/contacts/${encodeURIComponent(contactId)}/notes`, {
      method: "POST", headers, cache: "no-store", signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ body: noteBody }),
    });
    if (!note.ok) throw new Error(`GHL enquiry note failed (${note.status})`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("GCA enquiry delivery failed", error);
    return NextResponse.json({ error: "Enquiry service unavailable" }, { status: 502 });
  }
}
