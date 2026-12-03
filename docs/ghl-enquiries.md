# GoHighLevel website enquiries

The contact page and individual experience pages now use the native enquiry form. The browser posts to `/api/enquiries`; the server sends the contact, a `source-gca-website` tag and a note containing the request to the Gold Coast Accom GoHighLevel sub-account. The token never reaches the browser. Email and phone links remain available.

## Connect the client account

1. The client sub-account is **Airbnb Management Gold Coast**, location ID `sw2jzkX46Hszcb7xNKLr`. A dedicated **Gold Coast Accom Website Enquiries** private integration was created with only `contacts.write` scope. Do not use New Wave's own sub-account token.
2. `GHL_LOCATION_ID` and the sensitive `GHL_LOCATION_TOKEN` are configured for the `feat/ghl-enquiry-form` **Preview** branch in Vercel. Add them to **Production** only after the preview test and release approval. Keep values out of Git, issue comments and client-side variables.
3. A new draft workflow, [Website Enquiry – Gold Coast Accom](https://app.gohighlevel.com/v2/location/sw2jzkX46Hszcb7xNKLr/automation/workflow/e7f8683a-5c59-47f5-a883-273af939ef15), is saved in this sub-account. It triggers on **Note Added** with **Has Tag: `source-gca-website`**, then sends an internal email to `info@abmgc.com.au`. The tag is exclusive to contacts touched by this website form. Note Added handles a repeat enquiry from an existing contact; Contact Created alone does not. The trigger will also alert on a manually added note to one of these tagged contacts. A **Notes contains phrase: `Website enquiry:`** filter was tested but prevented enrollment for both API-created and manually created matching notes, so do not restore it without another verified test.
4. Preview tests confirmed that a clearly labelled synthetic contact, the tag and full enquiry notes reached this location. A repeat enquiry added another note to the same contact. With the working tag-only trigger, the repeat enquiry enrolled the contact and GHL marked the internal notification **Executed**; the test email arrived at `sam@newwavedm.com`. The notification recipient was then restored to `info@abmgc.com.au` and the workflow returned to **Draft**. Confirm the client address, publish the workflow, and add the credentials to Production when the site release is approved. Synthetic test contacts remain in GHL for review and cleanup. Do not merge or promote the form until the release is approved.

## Fields and handling

Name, email, phone, message and enquiry contact consent are required. Guest count and dates are optional. The experience page supplies its experience name as the subject. The server checks field lengths, dates, a honeypot and request origin before contacting GHL. The form shows success only after all three GHL writes succeed. No marketing opt-in is collected or implied.

The integration uses GHL API `v3` contact upsert, additive tags and contact notes. GHL's contact-notes route is currently documented as deprecated; migrate to the newer Notes API when the sub-account's note author user ID and `notes.write` access are available. Do not silently treat a contact upsert alone as delivered enquiry details.

## Verification status

Local lint and a webpack production build passed on 4 December 2026. A repeated Turbopack build could not bind an internal port in the sandbox, so it is not evidence of an application failure. The dedicated credential and branch Preview variables were created after the owner approved `contacts.write`. Preview GHL contact, tag, note, repeat submission, workflow execution and receipt of the test alert were verified on 4 December 2026. Production variables, workflow publication and site deployment remain pending release approval. A blank unused GHL form named `Form 5` was created during setup; it is not connected to the website. Never use a real guest's details for testing.
