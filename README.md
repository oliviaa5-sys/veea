# VEEA website — initial launch prototype

Open `index.html` in a browser. It is a complete, self-contained responsive static site, with no build step, CDN, external fonts or packages.

## Included
- Enterprise-facing homepage, six service offerings, pilot engagement, quality framework, contributor interest section.
- Responsive navigation, keyboard-accessible inquiry tabs, validated form inputs, draft copy and local text export.
- Original provisional VEEA wordmark and vector illustration.

## Before public launch
1. Confirm the VEEA name is available for the intended jurisdictions, trademark classes and domain. No trademark clearance or registration is represented.
2. Confirm the company identity, offerings and operating capacity. No invented customer logos, performance figures, certification or existing workforce size are used.
3. Acquire a domain and set up a business mailbox. Publish `index.html` using a static hosting service of your choice. No hosting account is needed for local preview.
4. For live inquiries, connect a secure form backend (or replace the draft forms with your approved provider's implementation). The optional `FORM_ENDPOINT` constant accepts a URL for a backend that accepts JSON POSTs and returns a successful HTTP status only after successful processing. Configure CORS if needed. Add server-side validation, rate limiting, spam protection, and appropriate data retention/access controls. Test both forms end to end. The default empty endpoint does NOT submit data. Preview forms only create an in-memory draft that a visitor may copy or save.
5. Add privacy and other legal notices tailored to the actual business, collection purposes, applicable jurisdictions, and data handling before collecting personal information or publishing live forms.
6. Test accessibility, mobile layouts, and real-device form delivery before launch.

The site deliberately avoids promising job openings, existing clients, operating metrics, or regulatory certifications. Contributor interest is not employment or project acceptance.
