# GoHighLevel website enquiries

The contact page and individual experience pages now use the native enquiry form. The browser posts to `/api/enquiries`; the server sends the contact, a `source-gca-website` tag and a note containing the request to the Gold Coast Accom GoHighLevel sub-account. The token never reaches the browser. Email and phone links remain available.

## Connect the client account

1. The client sub-account is **Airbnb Management Gold Coast**, location ID `sw2jzkX46Hszcb7xNKLr`. Create a **Private Integration Token in that sub-account** with `contacts.write` scope. Do not use New Wave's own sub-account token.
2. Set `GHL_LOCATION_ID` and `GHL_LOCATION_TOKEN` in the existing Vercel project's **Preview** server environment first. Add them to **Production** only after the preview test and release approval. Keep values out of Git, issue comments and client-side variables.
3. A new draft workflow, [Website Enquiry – Gold Coast Accom](https://app.gohighlevel.com/v2/location/sw2jzkX46Hszcb7xNKLr/automation/workflow/e7f8683a-5c59-47f5-a883-273af939ef15), is saved in this sub-account. It triggers on **Note Added** with **Has Tag: `source-gca-website`** and **Notes contains phrase: `Website enquiry:`**, then sends an internal email to `info@abmgc.com.au`. Confirm that address is the intended recipient and publish only after an end-to-end preview test. Note Added handles a repeat enquiry from an existing contact; Contact Created alone does not.
4. Test on a branch preview with a clearly labelled, consented test contact. Confirm the right sub-account receives the contact, tag, full note, and one alert. Then test a repeat enquiry with the same email. Remove the test records after verifying. Do not merge or promote the form until this passes.

## Fields and handling

Name, email, phone, message and enquiry contact consent are required. Guest count and dates are optional. The experience page supplies its experience name as the subject. The server checks field lengths, dates, a honeypot and request origin before contacting GHL. The form shows success only after all three GHL writes succeed. No marketing opt-in is collected or implied.

The integration uses GHL API `v3` contact upsert, additive tags and contact notes. GHL's contact-notes route is currently documented as deprecated; migrate to the newer Notes API when the sub-account's note author user ID and `notes.write` access are available. Do not silently treat a contact upsert alone as delivered enquiry details.

## Verification status

Local lint and a webpack production build passed on 4 December 2026. A repeated Turbopack build could not bind an internal port in the sandbox, so it is not evidence of an application failure. The workflow is saved but remains a draft. The Vercel project currently has no `GHL_LOCATION_ID` or `GHL_LOCATION_TOKEN` variable, so live GHL delivery, alert execution, preview behaviour and production deployment remain unverified. Automatic approval review blocked creation of a new persistent GHL credential until the user explicitly approves its `contacts.write` permission. A blank unused GHL form named `Form 5` was created during setup; it is not connected to the website. Never use a real guest's details for testing.
