# Booking and tracking register

Existing production identities and contracts. These public client-side IDs are configuration, not account credentials.

## PropertyStack

- Site: https://book.psdirectbooking.com/sites/gold-coast-accommodations
- Search: https://gold-coast-accommodations.book.psdirectbooking.com/embed/gold-coast-accommodations/properties
- Verified tag: palm beach.
- Implementation: components/PropertyListingsEmbed.tsx, lib/booking-collections.ts and approved direct links/redirects.
- PMS supplies inventory, rates, availability, policies and confirmation. No general API/feed access is assumed.
- Selected custom booking hostname awaits vendor activation/HTTPS verification; retain working hosted links.
- The enquiry form posts to `/api/enquiries`, which emails info@, izabel@ and admin@abmgc.com.au through Resend (reply-to set to the guest). GoHighLevel is no longer used. See [Website enquiries](website-enquiries.md).

## Measurement

| Platform | Existing identity |
| --- | --- |
| GA4 | G-871KB4KJ7W; separate loader in SiteAnalytics.tsx |
| GTM | GTM-T3B35NHW; existing Ads/contact tags, no duplicate GA4 loader |
| Google Ads | AW-11468534053; PMS booking send-to AW-11468534053/y5rICOfsjsQdEKXiz9wq; secondary action |
| Meta | 1508650386491858; main-site PageView in MetaPixel.tsx plus PMS native booking events |

Website measurement requires Vercel production and actual apex hostname. Previews must not produce production conversions. email_click, phone_click and booking_handoff indicate intent only.

Retain the Meta dataset despite its historical Hostaway display name. An old click-based Purchase rule is inactive to avoid counting payment attempts. Do not add duplicate purchase tags or re-enable that rule without evidence.

## Media

- Video sections: `lib/media.ts` (`pageMedia`, keyed by page path) rendered by `components/MediaFeatureSection.tsx` and `components/VideoEmbed.tsx`. Supports a file we host (in `public/` or a Vercel Blob URL, with poster), YouTube (privacy-enhanced domain) and Instagram Reels. YouTube and Instagram players load only after the guest presses play. Plays send a GA4 `video_start` event. Pages without an entry show no video section. Hosted MP4s are 5 MB or less and posters are WebP under 100 KB. The hosted poster loads when the frame enters the viewport. Footage with speech needs WebVTT captions (`speech: true`). Each section needs its own `id`. Reel entries need a poster. See [HANDOVER](../HANDOVER.md).
- Instagram feed: `components/InstagramFeed.tsx`, inside `<main>` on landing pages. The server reads the Instagram API with `INSTAGRAM_ACCESS_TOKEN` (bearer header, not the query string), caches for an hour, and serves tiles through `next/image`. Without the token, or if Instagram fails, the section is hidden and the status is logged without the token. The long-lived token lasts about 60 days. Set `INSTAGRAM_TOKEN_EXPIRES_AT` and `CRON_SECRET`. A daily cron warns before expiry. There is no store for an automatic refresh. Steps are in [HANDOVER](../HANDOVER.md).

## Limits and continuity

Page-view receipt was checked at launch. A genuine confirmed booking remains outstanding: check value, AUD, reservation/transaction ID and one event per booking, plus platform receipt. Direct visits do not prove Ads paid-click attribution. Do not create synthetic purchases or fake ad click IDs.

GA cross-domain rules cover marketing, selected booking hostname and both hosted PMS hosts; configuration alone does not prove attribution through embedded checkout.

Repository ownership changes must preserve the existing repository identity, Vercel project, production branch, domain and environment settings. Verify a branch push builds a preview under the agency owner, then merge only intended documentation. Compare live routes, indexing, PMS URLs and tracking bundles. No DNS, PMS/account or tracking identity changes are required.
