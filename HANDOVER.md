# Gold Coast Accom handover

Updated 4 December 2026. Use this file and current brief/tasks for present status; early draft entries in historical release notes are superseded by later outcomes.

## Production

- Website: https://goldcoast-accom.com.au ; www redirects to apex.
- Agency repository: https://github.com/New-Wave-Digital-MArketing/gold-coast-accom-website . Transferred the existing repository on 4 December 2026, preserving permanent repository ID 1353206868, visibility and all existing branch heads; do not create a replacement.
- Existing Vercel project: `gold-coast-accom-website`, ID `prj_AcYaojlCLrLhPS9heq4X9v4eZvsv`, agency team `team_ef1lsytkERUGjAApbPCbcwFD`.
- Production branch: main. Last application change before organisation: `06b6aaf573e9737ba2d12f4c9380d78726163e4f`, concierge imagery and favicon, PR4.
- Pre-transfer rollback deployment: `dpl_FEsW4Hcu5gPaDZFWqvQj7QDRLjqB`. Recheck current deployment before using a historical rollback reference.

## Operational contracts

PropertyStack controls inventory, availability, rates and booking confirmation. Booking links use https://booking.goldcoast-accom.com.au/. Only the Palm Beach collection tag is verified. Other collection pages use genuine team enquiry. Native fixtures are not live inventory. The enquiry form emails info@, izabel@ and admin@abmgc.com.au through Resend; GoHighLevel is not used. See docs/website-enquiries.md.

Preserve the existing GA4, GTM, Ads action and Meta identities; see [integrations](docs/integrations.md). The Meta dataset's legacy Hostaway name does not mean it should be deleted. Real completed-booking receipt and paid attribution remain unverified. Clicks and payment attempts are not purchases.

## Design and content

Retain the approved coastal photographic/video homepage, Montserrat and sparse Playlist Script accents. The minimal white redesign was rejected. Brand-board sample prices/ratings/guarantees are examples, not facts. Concierge service imagery includes two illustrative generated scenes; see [provenance](docs/concierge-image-sources.md).

## Next work

1. Resume owner-controlled genuine booking test when requested: verify value, AUD, reservation/transaction ID and deduplication separately in each platform.
2. Booking links use https://booking.goldcoast-accom.com.au/. HTTPS on that host was confirmed before the switch.
3. Map historical keywords to relevant existing pages, refreshing priority evidence and checking inventory before expansion.
4. Improve unique local content and photography through previews; preserve useful URLs/redirects.
5. Check physical iOS/Android journeys, additional PMS tags and future enquiry/CMS requirements.

## Organisation

Cinajus supplies the README/HANDOVER, source registers, integration status and explicit review-evidence pattern. GCA remains a production Next.js project; this task does not authorise a framework rewrite or duplicate staging project.

Private research/operational records live in the agency workspace outside public source. Repository records provide the safe technical handover; workspace brief/tasks retain internal detail. No Notion hub has been selected or created. Transfer verification evidence is held in the workspace outputs folder.

Transfer checks: the existing Vercel project automatically recognised the new agency owner. The first post-transfer branch push built preview deployment `dpl_6t4bFMGtXGL6VwHzVnGortM6zBGC` READY at `0249008`. All 23 live sitemap pages and ten homepage script bundles were byte-identical immediately before/after ownership transfer; hosted PMS site/search returned HTTPS200 and embed URLs were unchanged. Documentation-only changes do not alter application code, DNS, PMS settings or measurement configuration. Genuine completed-purchase testing remains a separate open task.
