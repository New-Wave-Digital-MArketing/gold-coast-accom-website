# Booking and tracking register

Existing production identities and contracts. These public client-side IDs are configuration, not account credentials.

## PropertyStack

- Site: https://book.psdirectbooking.com/sites/gold-coast-accommodations
- Search: https://gold-coast-accommodations.book.psdirectbooking.com/embed/gold-coast-accommodations/properties
- Verified tag: palm beach.
- Implementation: components/PropertyListingsEmbed.tsx, lib/booking-collections.ts and approved direct links/redirects.
- PMS supplies inventory, rates, availability, policies and confirmation. No general API/feed access is assumed.
- Selected custom booking hostname awaits vendor activation/HTTPS verification; retain working hosted links.
- The pending enquiry-form branch posts to `/api/enquiries` using the client's GHL sub-account token and ID in server-side Vercel Preview settings. Preview contact, tag, note, repeat enquiry, workflow execution and test alert receipt were verified on 4 December 2026; see [GHL enquiries](ghl-enquiries.md). Production currently uses email and telephone. Production variables, workflow publication and the site release remain pending.

## Measurement

| Platform | Existing identity |
| --- | --- |
| GA4 | G-871KB4KJ7W; separate loader in SiteAnalytics.tsx |
| GTM | GTM-T3B35NHW; existing Ads/contact tags, no duplicate GA4 loader |
| Google Ads | AW-11468534053; PMS booking send-to AW-11468534053/y5rICOfsjsQdEKXiz9wq; secondary action |
| Meta | 1508650386491858; main-site PageView in MetaPixel.tsx plus PMS native booking events |

Website measurement requires Vercel production and actual apex hostname. Previews must not produce production conversions. email_click, phone_click and booking_handoff indicate intent only.

Retain the Meta dataset despite its historical Hostaway display name. An old click-based Purchase rule is inactive to avoid counting payment attempts. Do not add duplicate purchase tags or re-enable that rule without evidence.

## Limits and continuity

Page-view receipt was checked at launch. A genuine confirmed booking remains outstanding: check value, AUD, reservation/transaction ID and one event per booking, plus platform receipt. Direct visits do not prove Ads paid-click attribution. Do not create synthetic purchases or fake ad click IDs.

GA cross-domain rules cover marketing, selected booking hostname and both hosted PMS hosts; configuration alone does not prove attribution through embedded checkout.

Repository ownership changes must preserve the existing repository identity, Vercel project, production branch, domain and environment settings. Verify a branch push builds a preview under the agency owner, then merge only intended documentation. Compare live routes, indexing, PMS URLs and tracking bundles. No DNS, PMS/account or tracking identity changes are required.
