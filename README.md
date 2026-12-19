# VEEA website — initial launch prototype
heheMJ

Built with [Next.js](https://nextjs.org) (App Router, TypeScript).

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000, and http://<your-IP>:3000 from other devices on your network
npm run build    # production build
npm run lint
```

## Structure
- `app/layout.tsx` — page metadata and root layout
- `app/page.tsx` — homepage sections
- `app/globals.css` — site styles
- `components/` — `Nav` (mobile menu), `Contact` (inquiry tabs and forms), `HeroVisual`, `ModeLink`, `Logo`, `Year`

## Included
- Enterprise-facing homepage, six service offerings, pilot engagement, quality framework, contributor interest section.
- Responsive navigation, keyboard-accessible inquiry tabs, validated form inputs, draft copy and local text export.
- Original provisional VEEA wordmark and vector illustration.

## SEO, share preview and icons
- Page title, description, keywords, Open Graph/Twitter tags and structured data (JSON-LD): `app/layout.tsx`, `app/page.tsx`, `lib/site.ts`
- Share picture (1200×630): `app/opengraph-image.tsx` (also used for X/Twitter)
- Site icon: `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.tsx`; app manifest: `app/manifest.ts`
- `robots.txt` and `sitemap.xml`: `app/robots.ts`, `app/sitemap.ts`

**Set your domain before going live:** add `NEXT_PUBLIC_SITE_URL=https://your-domain` to `.env.local` (and to your host's environment settings). Until then, share links and the sitemap point to `http://localhost:3000`, so previews won't show on other sites.

## Before public launch
1. Confirm the VEEA name is available for the intended jurisdictions, trademark classes and domain. No trademark clearance or registration is represented.
2. Confirm the company identity, offerings and operating capacity. No invented customer logos, performance figures, certification or existing workforce size are used.
3. Acquire a domain and set up a business mailbox. Deploy the Next.js app with a host of your choice (e.g. any Node or static hosting that supports Next.js). No hosting account is needed for local preview.
4. For live inquiries, connect a secure form backend (or replace the draft forms with your approved provider's implementation). The optional `NEXT_PUBLIC_FORM_ENDPOINT` environment variable accepts a URL for a backend that accepts JSON POSTs and returns a successful HTTP status only after successful processing. Configure CORS if needed. Add server-side validation, rate limiting, spam protection, and appropriate data retention/access controls. Test both forms end to end. The default empty endpoint does NOT submit data. Preview forms only create an in-memory draft that a visitor may copy or save.
5. Add privacy and other legal notices tailored to the actual business, collection purposes, applicable jurisdictions, and data handling before collecting personal information or publishing live forms.
6. Test accessibility, mobile layouts, and real-device form delivery before launch.

The site deliberately avoids promising job openings, existing clients, operating metrics, or regulatory certifications. Contributor interest is not employment or project acceptance.
