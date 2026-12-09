# Gold Coast Accom website

Live Next.js website at https://goldcoast-accom.com.au. PropertyStack supplies actual property inventory, availability, rates and bookings through hosted search and checkout.

## Project links

- Repository: https://github.com/New-Wave-Digital-MArketing/gold-coast-accom-website
- Vercel: existing `gold-coast-accom-website` project, New Wave Digital Marketing team
- Production branch: `main`; feature branches build review previews
- [Handover](HANDOVER.md), [brief](docs/project-brief.md), [tasks](docs/task-list.md)
- [Project records and storage](docs/project-index.md)
- [Booking and measurement register](docs/integrations.md)

This is the existing live project, not a new Cinajus/Smithkon staging pilot. Preserve production hosting and indexing.

## Develop and validate

Use Node.js 22.6 or newer and the committed npm lockfile.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

Development: http://localhost:3000. `npm run start` serves the production build. If sandbox restrictions prevent Turbopack's CSS worker binding a port, `npx next build --webpack` is the local alternative; do not change application code for this restriction.

Use a feature branch and preview before merging. Main deploys to the existing production project. Preview builds suppress marketing tracking and use noindex controls.

## Source layout

| Path | Purpose |
| --- | --- |
| `app/` | Native routes, metadata, sitemap and robots |
| `components/` | Shared UI, booking, enquiry and analytics |
| `lib/` | Page content, migration routes and verified collections |
| `public/` | Publicly downloadable production assets |
| `docs/` | Share-safe project/technical records and provenance |
| `scripts/check-launch.py` | Existing local production HTTP checks, port 3011 |

`lib/property-catalogue.ts` is not a live PMS API. Do not expose its fixtures as actual inventory. `PropertyListingsEmbed.tsx` and approved hosted links are the current integration.

## Records and secrets

The repository was public before transfer. Keep private research, internal client notes, DNS backups, support conversations and credentials outside published source. The agency workspace retains originals and operational evidence; see the project index. Never commit environment/authentication files or guest/payment records.
