import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const RESEND_API = "https://api.resend.com/emails";
// Enquiry notifications. The sending domain must be verified in Resend.
const ENQUIRY_FROM = process.env.ENQUIRY_FROM || "Gold Coast Accom Website <enquiries@goldcoast-accom.com.au>";
const ENQUIRY_RECIPIENTS = ["info@abmgc.com.au", "izabel@abmgc.com.au", "admin@abmgc.com.au"];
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

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("GCA enquiry email is not configured");
    return NextResponse.json({ error: "Enquiry service unavailable" }, { status: 503 });
  }

  const pageUrl = field(raw.pageUrl, 500);
  const referrer = field(raw.referrer, 500);
  let referringSite = "";
  try {
    const url = new URL(referrer);
    if (url.protocol === "https:" || url.protocol === "http:") referringSite = url.origin;
  } catch { /* Referrer is optional. */ }
  const text = [
    `New website enquiry: ${subject}`, "",
    `Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`,
    guests && `Guests: ${guests}`, checkIn && `Check-in: ${checkIn}`, checkOut && `Check-out: ${checkOut}`, "",
    "Message:", message, "",
    pageUrl.startsWith("https://goldcoast-accom.com.au/") && `Page: ${pageUrl}`,
    referringSite && `Referrer site: ${referringSite}`,
    "Consent: Agreed to be contacted about this enquiry",
    "", "Reply to this email to respond to the guest directly.",
  ].filter(line => line !== false && line !== null && line !== undefined).join("\n");

  try {
    const response = await fetch(RESEND_API, {
      method: "POST", cache: "no-store", signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: ENQUIRY_FROM,
        to: ENQUIRY_RECIPIENTS,
        reply_to: email,
        subject: `Website enquiry: ${subject} from ${name}`.replace(/[\r\n]+/g, " "),
        text,
      }),
    });
    if (!response.ok) throw new Error(`Resend send failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("GCA enquiry delivery failed", error);
    return NextResponse.json({ error: "Enquiry service unavailable" }, { status: 502 });
  }
}
