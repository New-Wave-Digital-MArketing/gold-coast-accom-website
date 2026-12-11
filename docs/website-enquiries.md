# Website enquiries

The contact page and individual experience pages use the native enquiry form. The browser posts to `/api/enquiries`. The server validates the request (field lengths, dates, honeypot, request origin) and emails it through **Resend** to:

- info@abmgc.com.au
- izabel@abmgc.com.au
- admin@abmgc.com.au

The email is sent from `enquiries@goldcoast-accom.com.au` with **reply-to set to the guest**, so staff reply directly from their inbox. The form shows success only after Resend accepts the email. On failure the guest is told to email admin@abmgc.com.au.

The thank-you message replaces the form. On the contact page the card stays as tall as the introduction beside it, so the message is centred in that card instead of sitting at the top of an empty box. The message is then scrolled into view, if it is not already, and focused. The scroll is instant when the guest prefers reduced motion. The same behaviour is used for the concierge, experience and padel enquiry forms. Spam protection is still only the honeypot field plus the request-origin check.

Recipients live in `ENQUIRY_RECIPIENTS` in `app/api/enquiries/route.ts`. `ENQUIRY_FROM` can override the sender address.

## Configuration

- Resend was added through the Vercel Marketplace on 7 December 2026, which provides `RESEND_API_KEY` to the project. Keep the key out of Git and client-side variables.
- `goldcoast-accom.com.au` must be verified as a sending domain in Resend (DNS at GoDaddy). Until it is, Resend rejects sends and the form shows the error message.

## Fields

Name, email, phone, message and enquiry contact consent are required. Guest count and dates are optional. Experience pages supply the experience name as the subject. No marketing opt-in is collected or implied, and enquiries are not stored by the website.

## History

Until 7 December 2026 the form sent enquiries to the client's GoHighLevel sub-account. Production credentials were never added, so live submissions failed. GoHighLevel was removed in favour of direct email. The GHL variables on the `feat/ghl-enquiry-form` preview branch, the private integration token and the draft "Website Enquiry – Gold Coast Accom" workflow are no longer used and can be revoked or deleted.

## Testing

Never use a real guest's details. Use a clearly labelled synthetic enquiry on a preview deployment and confirm receipt in all three inboxes before release. Local checks of the thank-you state should stub `POST /api/enquiries` so no email is sent.
