# Draft release QA

## Launch candidate — 3 December 2026

Base: merged main `48cda9b630675544f667f1bff47dd696eb93fe4b` (PR #1). This branch preserves the merged coastal/video homepage. No DNS change or production release has been made by this branch.

Verified through authorised Google tools:
- GA4 property `444007545`, stream `8217902186`, measurement ID `G-871KB4KJ7W`, default URL `https://goldcoast-accom.com.au/`. Reuse this stream; the separate old Hostaway property is not the marketing stream.
- Search Console URL-prefix property `https://goldcoast-accom.com.au/` returns `siteOwner`. Existing HTML verification token retained in the root metadata.
- Published GTM container `GTM-T3B35NHW`, version 5, contains Google Ads/contact tags, but no GA4 tag. The website therefore loads the existing GTM container and the existing GA4 stream separately. No GTM publication made.
- November 2026 GA4 report includes page views on the marketing domain and both PropertyStack booking hosts. No purchase event appears in that report; it is not proof that checkout conversions work. PropertyStack's public embed configuration contains the same GA4 and GTM IDs.
- Analytics loads only for production builds served at `goldcoast-accom.com.au`. Custom `email_click`, `phone_click` and `booking_handoff` events record intent, never successful enquiries or completed bookings. Link query strings and email bodies are not copied into these custom event parameters. GA4 default collection settings still require review for any sensitive URL handling.

Migration work: restore `/blog`, the business-trip article, `/services`, `/house-keeping`, `/airport-transfers-and-chauffuer`, `/nature-based-stays-on-the-gold-coast`, `/partner-program` and the human sitemap. Consolidate duplicate luxury and affiliate paths with permanent redirects. The old affiliate page contains placeholder commission/contact details; the replacement invites a direct enquiry without promising those terms. Current property fixtures remain unexposed. Unknown/test/property paths retain genuine 404 responses.

Validation: production-mode Webpack build and TypeScript pass; targeted ESLint and whitespace checks pass. `python3 scripts/check-launch.py` passes for 23 native sitemap URLs, one H1 per page, canonical URLs, parseable JSON-LD, verification metadata, selected permanent redirects, 404s, production robots and noindex headers on Vercel hosts. Analytics loader/event checks passed in a JavaScript VM. These checks do not establish browser rendering, mobile checkout, live analytics receipt, accessibility or performance scores.

Open launch requirements:
1. DNS access: public nameservers are `ns51.domaincontrol.com` and `ns52.domaincontrol.com`; apex A records are `141.193.213.10` and `141.193.213.11`, and www CNAME is `wp.wpenginepowered.com`. Export the full current zone (including email-related TXT/CNAME/MX) before cutover. No MX was returned by this public lookup; do not infer that there is no email service. Vercel currently has only its default `.vercel.app` project domain. Domain access through the Vercel connector returned 403; no Vercel CLI is installed.
2. Policy copy: `/privacy` now contains the newly written Australian policy with owner-supplied company details (see docs/privacy-policy-basis.md). Confirm the stated business handling matches actual operations and publish the same policy to the PropertyStack site, whose privacy page is still unpublished. `/terms` and `/booking-policies` retain their draft wording and need reconciliation with the existing actual PropertyStack booking terms. These policy routes remain noindex.
3. Real phone checks: desktop browser attachment is blocked by the Codex network-policy/version error. Signed-in phone Home → Palm Beach → Browse all stays → a matching listing, plus date/guest entry and checkout handoff, remain unverified. No booking/payment or enquiry was submitted.
4. PropertyStack: only the Palm Beach collection tag is verified. Other collections use actual team enquiry; no general inventory API/feed access has been established. Confirm the remaining generated embed URLs before enabling filtered lists.
5. Analytics: verify GA4 Realtime/DebugView after release, route-change measurement, same-stream cross-domain linker and completed-booking event/transaction ID/revenue/currency handling with PropertyStack. A booking-link click is not a purchase. The legacy GTM form conversion fires on the old thank-you URL; the current email enquiry path never visits it and must not manufacture a successful-form event.
6. Keep the old hosting available for rollback. Attach apex/www to the existing Vercel project, inspect its exact DNS requirements, verify HTTPS and canonical redirects, obtain final release approval and only then switch website records. Preserve all other zone records. Submit/check the new sitemap in the existing Search Console property after the domain serves the new site.

## Enquiries and booking

The preview uses the existing public email address and phone number. The email button opens a prefilled draft and does not claim that an enquiry was sent. No web-form data is captured by this version. An actual web submission should only be re-enabled after the team approves the transport and recipient and verifies reply routing, errors, spam protection and receipt. Review the no-form path before cutover.

Property Stack provides property availability and prices. The independently hosted all-stays link works without the embedded frame. Mock property pages are not exposed; unmatched paths return a 404.

The current page assets copied from the old site's `/wp-content/uploads/` paths are served locally so those pages don't depend on a retiring WordPress origin.

## SEO migration

- Preserve the eight live paths with equivalents. Next normalises trailing slashes.
- The draft redirects About, Accommodation and the two general experiences paths to the corresponding rebuilt pages. Both old Panoramic Penthouse URLs point at the matched hosted listing. Confirm the whole schedule with Sam before cutover.
- Confirm whether the duplicate Luxury page can move to the rebuilt Luxury page and what to do with the two old external feature-listing targets (269118 and 270083). Do not route either listing to an unverified property.
- Preserve or explicitly decide the fate of the two indexed articles, blog landing, affiliate/partner pages, transfers, services, housekeeping, human sitemap and legacy thank-you path before switching the domain. Do not bulk-redirect them to the homepage. Confirm the old thank-you path is not needed for tracking.
- Check organic traffic and backlinks separately. Sitemap presence shows a URL exists, not what it contributes.
- Only the production allowlist participates in the sitemap. Preview builds emit a noindex response header, disallow crawling and return an empty sitemap. Verify redirects, deployed response headers, canonical hosts and real 404s on the exact release candidate.

## 3 December — authenticated setup completed

- Apex and www are attached to the existing Vercel project and ownership is verified. www has a permanent 308 to the apex. Website DNS still points to WP Engine; the customer-domain cutover has not happened.
- GoDaddy booking and www.booking CNAME records now use the exact PropertyStack target `d2fl23yd4vassc.cloudfront.net`. PropertyStack lists `booking.goldcoast-accom.com.au` as Pending and explicitly requires support activation. Keep the working hosted booking links until HTTPS is active.
- Organisation privacy policy saved in the PropertyStack management account and publicly verified at the hosted `/privacy`. Direct booking v27 removed the inaccessible private YouTube hero and added homepage SEO; subsequent settings publication added site SEO defaults and confirmed-booking Ads tracking. Property titles and descriptions were not edited.
- Meta connector verified GCA/ABMGC account `535688948936043`, business `754879910033576`. The active dataset `1508650386491858` has the legacy name “Hostaway Booking Engine”, but is receiving PropertyStack browser events. Retain its ID/history. The new website now uses the same pixel for initial and client-navigation PageView events; simulation confirmed one loader/init and no tracking on preview/local hosts. No fabricated lead or purchase events.
- Created secondary Google Ads purchase conversion `7927477863`, “Gold Coast Accom - PropertyStack confirmed booking”, in existing Airbnb Management account `1716154370`. Dynamic values, AUD default, transaction IDs, many-per-click; `primary_for_goal=false`. PropertyStack now has `AW-11468534053` / `y5rICOfsjsQdEKXiz9wq`, saved and republished. No bidding goals, campaign budgets/status, billing, or ABMGC tags changed. A real confirmed-booking receipt still needs validation.
- GA4 Configure your domains was empty. Published version 2 of the existing Google-tag settings container (`6233692001/186657403`) with one change: exact-host regex covering main, booking subdomain and both hosted PropertyStack hosts. Existing GTM web container `GTM-T3B35NHW` remains v5; it has no GA4/Meta tag or booking-purchase tag, avoiding duplicate base/purchase instrumentation.
- Native website policy pages now link to the existing actual PropertyStack guest terms; generic draft notice removed. Privacy copy includes Meta measurement disclosure.
- Production Webpack build and TypeScript pass. Full ESLint has zero errors and three existing image warnings. Launch HTTP checks pass all 23 sitemap URLs, canonical/H1/JSON-LD, redirects, robots and 404s. Real mobile booking flow and post-cutover event receipt remain to do.

Deployed browser verification at exact commit 7c2a23a: homepage logo, Playlist Script, hero video and client navigation render correctly. Palm Beach embed shows three tagged real properties. Opened Ocean's Edge, selected 17–20 January 2027; PropertyStack returned its date-specific four-night minimum. Extended checkout to 23 January, received a live six-night quote, and reached checkout with matching dates, two guests and the same breakdown. No guest data/payment/booking submitted. Checked 390px homepage menu and checkout layout and 412px location/guest controls; increased guest count using the accessible controls. These are Chrome responsive checks, not physical iOS/Android tests. Restored normal viewport and closed DevTools. Vendor console 422s correspond to rejected quote requests; other warnings concern Maps loading/preloads/unload policy. No native-route rendering error observed in the deployed preview.

The local workspace has nine iCloud `dataless` asset/font placeholders, causing blank local assets and blocked reads. This did not affect Git-based Vercel previews; avoid interpreting the local screenshot as a production asset failure. Full local route/HTTP checks still pass. Source content was not replaced with invented images.

Public PMS inventory verifies Beachfront Luxury and Elite Penthouse Escape slugs. Added permanent redirects for both legacy featured pages, old housekeeping and surf-concierge links, plus the old Hostaway booking/search page paths. Unknown test/property URLs remain genuine 404s.

Search Console page audit, 1 September–30 November 2026: 17 returned landing URLs; nine had clicks. Homepage 195 clicks, contact 10, corporate 5, duplicate luxury 3, main luxury 2, convention centre/transfers/FAQs/business-trip guide 1 each. Every clicked URL has a retained native page or relevant permanent redirect. Blog, beachfront and housekeeping also had impressions and are retained. Test URLs with six impressions each intentionally retire to 404. API top-row reporting does not prove there are no other indexed URLs/backlinks.
