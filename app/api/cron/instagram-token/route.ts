import "server-only";
import { cronAuthorized, describeInstagramToken } from "../../../../lib/instagram-api";

export const dynamic = "force-dynamic";

// Vercel Cron calls this daily. It cannot store a refreshed token (no Blob, KV
// or Edge Config in this project), so it warns in the logs when the configured
// expiry is inside 14 days, missing or already past. Visitors never see this route.
export function GET(request: Request) {
  if (!cronAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ ok: false }, { status: 401 });
  }
  if (!process.env.INSTAGRAM_ACCESS_TOKEN) {
    return Response.json({ ok: true, state: "disabled" });
  }
  const report = describeInstagramToken(process.env.INSTAGRAM_TOKEN_EXPIRES_AT, new Date());
  if (report.message) {
    if (report.level === "expired" || report.level === "invalid") console.error(report.message);
    else console.warn(report.message);
  }
  return Response.json({ ok: true, state: report.level });
}
