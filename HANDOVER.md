# Gold Coast Accom handover

Updated 4 December 2026. Use this file and current brief/tasks for present status; early draft entries in historical release notes are superseded by later outcomes.

## Production

- Website: https://goldcoast-accom.com.au ; www redirects to apex.
- Agency repository: https://github.com/New-Wave-Digital-MArketing/gold-coast-accom-website . Transferred the existing repository on 4 December 2026, preserving permanent repository ID 1353206868, visibility and all existing branch heads; do not create a replacement.
- Existing Vercel project: `gold-coast-accom-website`, ID `prj_AcYaojlCLrLhPS9heq4X9v4eZvsv`, agency team `team_ef1lsytkERUGjAApbPCbcwFD`.
- Production branch: main. Last application change before organisation: `06b6aaf573e9737ba2d12f4c9380d78726163e4f`, concierge imagery and favicon, PR4.
- Pre-transfer rollback deployment: `dpl_FEsW4Hcu5gPaDZFWqvQj7QDRLjqB`. Recheck current deployment before using a historical rollback reference.

## Operational contracts

PropertyStack controls inventory, availability, rates and booking confirmation. Keep working hosted booking URLs until the custom booking domain is active over HTTPS. Only the Palm Beach collection tag is verified. Other collection pages use genuine team enquiry. Native fixtures are not live inventory. The enquiry form emails info@, izabel@ and admin@abmgc.com.au through Resend; GoHighLevel is not used. See docs/website-enquiries.md.

Preserve the existing GA4, GTM, Ads action and Meta identities; see [integrations](docs/integrations.md). The Meta dataset's legacy Hostaway name does not mean it should be deleted. Real completed-booking receipt and paid attribution remain unverified. Clicks and payment attempts are not purchases.

## Design and content

Retain the approved coastal photographic/video homepage, Montserrat and sparse Playlist Script accents. The minimal white redesign was rejected. Brand-board sample prices/ratings/guarantees are examples, not facts. Concierge service imagery includes two illustrative generated scenes; see [provenance](docs/concierge-image-sources.md).

## Media

Video sections stay hidden until `pageMedia` in `lib/media.ts` has an entry. The Instagram feed stays hidden until `INSTAGRAM_ACCESS_TOKEN` is set. PropertyStack remains the source for stays, rates and bookings.

Hosted video (`kind: "file"`):

- H.264 MP4, 5 MB or less.
- Poster is WebP, under 100 KB. `npm run dev` and `npm run build` run `scripts/check-hosted-media.ts` first and stop when a local poster or video is over the limit, or when a poster is not WebP.
- The poster is not requested until the video frame is in view, so it does not compete with the hero.
- Footage with spoken words sets `speech: true` and a WebVTT captions file. Silent or music-only footage can omit captions.
- Instagram reel entries require a poster (same WebP budget). The playing embed is taller than 9:16 so Instagram's header and caption are not cropped. The reel facade shows the title as well as "Play Reel".
- Pass a unique `id` to each `MediaFeatureSection`. The feed renders inside `<main>` on landing pages.

Instagram token:

This project has no Blob, KV or Edge Config store, so a refreshed token cannot be saved by the site. A daily Vercel cron, `GET /api/cron/instagram-token` at 16:00 UTC, reads `INSTAGRAM_TOKEN_EXPIRES_AT` and writes an error to the Vercel logs when that date or `CRON_SECRET` is missing. It warns when the date is inside 14 days, and logs an error when the date is invalid or past. The route still returns 401 without `CRON_SECRET`. Logs name the missing setting and never include the secret or the token. The feed still renders nothing for visitors when Instagram fails. Failures log the HTTP status and the error type or code, never the token.

Media reads send the token as `Authorization: Bearer`. Meta's published refresh sample still puts `access_token` in the query string. Prefer the bearer header for the refresh as well, with `grant_type=ig_refresh_token` in the query. If Meta rejects the header, use the query form only from a private terminal. Do not copy that URL into chat, tickets or git.

Manual refresh, while the token is still valid and at least 24 hours old:

1. `GET https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token` with header `Authorization: Bearer` and the current token.
2. The JSON returns a new `access_token` and `expires_in` (seconds, about 60 days). Do not paste the token into the repository, a log or chat.
3. In the Vercel project set `INSTAGRAM_ACCESS_TOKEN` to the new token and `INSTAGRAM_TOKEN_EXPIRES_AT` to the new expiry as a UTC ISO date, for example `2026-03-01T00:00:00Z`.
4. Set `CRON_SECRET` to a long random string. Vercel sends it as `Authorization: Bearer` on the cron request. The route rejects calls without that header.
5. Redeploy so the new values are picked up. Confirm the feed on a Preview deployment before copying the same values to Production.

Real-token checks wait until that Preview token is in place.

## Next work

1. Resume owner-controlled genuine booking test when requested: verify value, AUD, reservation/transaction ID and deduplication separately in each platform.
2. Confirm PropertyStack support activation/HTTPS before switching booking links.
3. Map historical keywords to relevant existing pages, refreshing priority evidence and checking inventory before expansion.
4. Improve unique local content and photography through previews; preserve useful URLs/redirects.
5. Check physical iOS/Android journeys, additional PMS tags and future enquiry/CMS requirements.

## Organisation

Cinajus supplies the README/HANDOVER, source registers, integration status and explicit review-evidence pattern. GCA remains a production Next.js project; this task does not authorise a framework rewrite or duplicate staging project.

Private research/operational records live in the agency workspace outside public source. Repository records provide the safe technical handover; workspace brief/tasks retain internal detail. No Notion hub has been selected or created. Transfer verification evidence is held in the workspace outputs folder.

Transfer checks: the existing Vercel project automatically recognised the new agency owner. The first post-transfer branch push built preview deployment `dpl_6t4bFMGtXGL6VwHzVnGortM6zBGC` READY at `0249008`. All 23 live sitemap pages and ten homepage script bundles were byte-identical immediately before/after ownership transfer; hosted PMS site/search returned HTTPS200 and embed URLs were unchanged. Documentation-only changes do not alter application code, DNS, PMS settings or measurement configuration. Genuine completed-purchase testing remains a separate open task.
