# Mauliv

Mauliv is an AI data services company: people review AI answers, label data and check quality for teams that build models. This repository holds the public website, the contributor workspace and a small operations (admin) area.

**Current state:** the interface is complete enough to click through. There is no authentication and no database connected, so nothing is stored. See [What is real and what is a placeholder](#what-is-real-and-what-is-a-placeholder).

## Repository layout

This repository holds **two separate sites**, deployed as two Vercel projects from this one repo:

| Folder | Site | Domain | Vercel project |
| --- | --- | --- | --- |
| repo root | The work platform (this app): public site, contributor workspace, operations | `work.mauliv.com` | existing (`veea-three`) |
| `mauliv-health/` | Mauliv Health marketing site (standalone Next.js app) | `mauliv.com` (DNS pending) | new, Root Directory `mauliv-health` |

The two apps share no code. The health app copies the brand (fonts, colours, the square look) so it can deploy on its own. See `mauliv-health/README.md` to run it.

## Deployment (two sites)

Both sites deploy from this repo as two Vercel projects, each with its own Root Directory (Vercel supports connecting multiple projects to one repository).

**Work platform (already live):**

- Vercel project `veea-three`, Root Directory = repo root (unchanged).
- Domains: `work.mauliv.com` (custom) and `veea-three.vercel.app` (free fallback).
- Nothing about this project changes.

**Health site (to set up):**

1. In Vercel, create a new project and import this same GitHub repo.
2. Set **Root Directory** to `mauliv-health`.
3. Deploy. It gets its own free `*.vercel.app` URL.
4. To go live on `mauliv.com`: in that project's **Settings -> Domains**, add `mauliv.com` (and `www.mauliv.com`), then add the DNS records Vercel shows at your registrar. Vercel issues the SSL certificate automatically once DNS resolves.

"For businesses" in the work platform's header links to `https://mauliv.com` (and to `localhost:3001` in development). The address is in `lib/site.ts`.

You can't get `work.veea-three.vercel.app`: Vercel issues no certificate for a third-level name under `vercel.app`, so each project keeps one two-level `*.vercel.app`. The real addresses are the custom domains; the `*.vercel.app` names are only fallbacks.

Set `NEXT_PUBLIC_SITE_URL` on the work-platform project to `https://work.mauliv.com` so canonical links and structured data use the real address.

## Quick start

Needs Node.js 22.13 or newer.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint
```

This app (the work platform) deploys to Vercel from the repo root. See [Deployment (two sites)](#deployment-two-sites) below for the health site and the domain setup.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes, in production | Public address used in structured data. Without it, `lib/site.ts` falls back to an old preview address. |

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Plain CSS. There is no component library and no utility framework in use
- `lucide-react` for icons, `geist` for fonts, `zod` for request validation
- Drizzle ORM for the database schema and migrations (SQLite dialect, not connected)

`next.config.ts` sets `typescript.ignoreBuildErrors`, so the build does not fail on type errors. Run `npx tsc --noEmit` yourself. The only expected errors are in `app/api`, because `getDb()` is a stub that never returns.

## Pages

| Route | What it is | Main files |
| --- | --- | --- |
| `/` | Home page | `app/page.tsx` |
| `/opportunities` | Public list of open roles | `app/opportunities/` |
| `/company`, `/security`, `/blogs`, `/faq` | Content pages | `app/<name>/page.tsx`, `lib/faq.ts` |
| `/contact` | Project request form for businesses | `app/contact/` |
| `/terms`, `/privacy` | Legal pages. Drafts that need legal review | `lib/legal.ts`, `components/LegalPage.tsx` |
| `/contributor`, `/contributor/signup` | Sign-in, sign-up and the contributor workspace | `app/workspace.tsx`, `app/contributor/` |
| `/operations` | Admin area | `app/workspace.tsx` |
| `/client` | Redirects to `/contact` | `app/client/page.tsx` |

## How the workspace fits together

`app/workspace.tsx` loads the user's data, shows the sign-in card, and owns two functions that everything else uses:

- `save(change, message)` applies a change to the whole state and sends it to the server.
- `act(action, body, track, token)` handles steps the server must control: uploads, assessments and interview requests.

It then hands over to one of two interfaces:

- **Contributor:** `app/contributor/portal.tsx` (sidebar, Home, Opportunities, Contract, Earnings) and `app/contributor/profile.tsx` (Profile). Styles are in `portal.css`, with every class prefixed `pt-`.
- **Admin:** the render functions inside `app/workspace.tsx`.

Pages inside the workspace use the URL hash: `#Home/Offers`, `#Opportunities/p1`, `#Contract/<id>`, `#Earnings`, `#Profile/skills`.

**To add or change a profile field**, edit two places: the `TABS` list in `app/contributor/profile.tsx`, which draws the form and the setup checklist, and `profileFields` in `app/data.ts`, which decides what may be saved.

### Styling

- Global styles and the type scale are in `app/globals.css`. Marketing pages sit inside `.corporate`.
- Three fonts, set in `app/layout.tsx`: serif for headlines (`--serif`), sans for reading and controls (`--sans`), mono for small labels and figures (`--mono`).
- `app/square.css` holds the square, outlined look. Remove its import in `app/layout.tsx` to return to rounded corners, or change `--curve` (0 is square, 1 is the original rounding). Write new corners as `calc(8px*var(--curve,1))` so they follow it.
- Keep weights light. Size, typeface and colour carry the hierarchy; 500 is the heaviest weight outside the logo.

### Homepage hero and backgrounds

The hero is in `components/home/`. The footer gradient is on every page; on the homepage it also runs up behind the pilot section.

| To change | Edit |
| --- | --- |
| The hexagon drawing: how far it tilts and how softly it follows the mouse, the points and their names | `TILT`, `SHIFT`, `GLIDE`, `NODES` and `SPARKS` at the top of `HeroVisual.tsx`. Its other movement is in `home.css`, in the rules that start with `.hv` |
| Colour and glitter of the bar that wipes over the changing word | `--bar` and `--bar-glitter` in `home.css`. Timing is at the top of `components/MaulivReveal.tsx` |
| Hero background: grain, glitter, speed, colours | The top of `HeroBackground.tsx` |
| Pilot and footer gradient: sharpness, grain, colours | The top of `components/FooterBackground.tsx` |

`lib/shader.ts` draws both backgrounds with plain WebGL. It pauses off screen, holds still for people who prefer less motion, and falls back to CSS gradients.

## What is real and what is a placeholder

| Area | Today |
| --- | --- |
| Email sign-in | Placeholder. Any text signs you in. Nothing is checked |
| "Continue with Google" | Inactive |
| Workspace data | Held in memory and lost on refresh. Starts with example records marked "Sample" |
| `/operations` | Opens for anyone in preview, with empty local data. It cannot see any contributor's records |
| `/api/workspace` | Written, but always returns 401 because there is no session |
| `/api/contact` | Validates input, then returns 503 because there is no database |
| `/api/support` | Does not exist. Support chat answers from `lib/faq.ts`, and tickets cannot be submitted |
| Payments | Records only. No money moves |
| Identity checks | Manual. An admin pastes a Persona link and confirms the result |
| Roles, team profiles, rates | Examples |

## Backend guide

### Order of work

1. **Authentication.** Replace the body of `getSessionUser()` in `app/api/workspace/route.ts` so it returns `{ userId, displayName, email }` for a verified session. Then replace the placeholder `signIn` and `signOut` in `app/workspace.tsx`. The card in `app/auth-card.tsx` already collects the email.
2. **Database.** Make `getDb()` in `db/index.ts` return a Drizzle client. The schema is SQLite, so libSQL works with no changes; Postgres needs `db/schema.ts` ported. Run `npm run db:generate` after schema changes. Migrations are in `drizzle/`.
3. **File storage.** Resumes and assessment videos use `env.BUCKET` in the workspace route, which is undefined. Swap `put`, `get` and `delete` for your storage service. Keep files private and serve them through the API.
4. **Support.** Add `app/api/support/route.ts`. `support/server.ts` is a working reference for the logic, limits and tables, written for a different host.
5. **Shared records.** See the next section before you open sign-ups.

### Must change before real users

- **Each user has one JSON document.** The `workspaces` table stores a whole `State` per user, and an admin only sees their own. Real use needs separate tables for profiles, projects, applications, contracts, submissions and payments, with admins reading across users.
- **Admin access** is one hard-coded email hash, in `app/api/workspace/route.ts` and again in `support/server.ts`. Replace both with roles stored on the user.
- **Assessment questions ship to the browser** (`app/countries.ts`). Move them to the server.
- **Sample projects** come from `seed()` in `app/data.ts`, for both the public list and the workspace. Read them from the database instead.
- **Sensitive-content choices** (`profile.sensitive`) are only stored. Matching must respect them.
- **Notification choices** (`profile.notify`) are only stored. No email is sent anywhere.
- **Account deletion and data export** go through the contact form. The privacy policy promises both.

### Data model

Types are in `app/data.ts`. One `State` holds:

| Key | Contents |
| --- | --- |
| `profile` | Contributor details as strings. Multiple choices are joined with `", "`, and languages look like `English (Native), French (Fluent)`. Also `status`, `resume`, `avatar`, and the verification fields below |
| `projects` | `title`, `type`, `description`, `rate`, `contract`, `hours`, `locations`, `status` |
| `applications` | One row per contributor and project, from application to finished contract |
| `assessments` | `track`, `status`, and the answer or video |
| `submissions` | Completed task evaluations: `choice`, `accuracy`, `reason`, `status`, `feedback` |
| `payments` | `project`, `amount`, `status`, `note`, `date` |
| `inquiries` | Business requests entered by an admin |

**Application status:**

```
Applied ──> Offered ──> Accepted ──> Assigned ──> Completed
   │            └─────> Declined
   └──────────────────> Disqualified
```

The contributor applies and answers offers. An admin does everything else. The workspace shows `Accepted` and `Assigned` as contracts, `Offered` as offers, and `Applied` as applications.

**Profile status:** `Not registered` → `Pending review` → `Approved` or `Needs revision`. A contributor counts as verified only when the status is `Approved` and `personaVerified`, `matches` and `resume` are all set. Changing the legal name, expertise or experience sends the profile back for review (`editProfile` in `app/data.ts`).

### API

**`GET /api/workspace?portal=contributor|admin`** returns `{ identity, country, state, revision, inbox? }`. Add `&file=resume` or `&file=<assessment id>` to download a file. If the user has no supported country yet, `state` is left out.

**`POST /api/workspace?portal=…`** with `{ state, revision }` saves a change. The server compares it with the stored state and accepts exactly one allowed change (`app/permissions.ts`). A stale `revision` returns 409. The response is `{ state, revision, token }`.

**`POST /api/workspace?portal=…&action=…`** runs one controlled step:

| Action | Body | Rules |
| --- | --- | --- |
| `location` | `{ code }` | Set once per account. Work is open to US and CA only (`available` in `app/countries.ts`) |
| `resume` | PDF file | Up to 5 MB. Checked by file signature |
| `start` | none, with `&track=` | One attempt per track. Returns a token |
| `answer` | `{ answer }` | Up to 5,000 characters. Needs the token in `X-Attempt` |
| `video` | WebM or MP4 | Up to 25 MB. Language tracks only. Needs `X-Attempt` |
| `interview` | `{ id, time }` | Future ISO time, once per application |
| `review-request` | `{ id, status }` | Admin only. Updates a business request |

**`POST /api/contact`** with `{ id, name, email, company, service, requirements }` returns 204 when saved. `id` is a UUID made in the browser, so a retry does not create a duplicate. `service` is a comma-separated list.

**`POST /api/support`** (to be built) is called by `components/Support.tsx` with one of:

| Request | Response |
| --- | --- |
| `{ action: "chat", history }` | `{ ai, answer, escalate }` |
| `{ action: "ticket", id, summary, details }` | `{ id }` |
| `{ action: "inbox" }`, admin only | `{ tickets }` |

### Rules worth keeping

- Never trust `state` from the browser. Rebuild each change from the stored record, as `app/permissions.ts` does. This is what stops contributors from changing their own rate, status or verification.
- Never ask for bank details, passwords or ID documents in forms or chat.
- Return `Cache-Control: no-store` for anything personal.

## Other files

- `support/`, `SUPPORT.md` and `Mauliv-DEVELOPMENT.md` describe an earlier hosting setup. Use them for background; where they disagree with this file, this file is current.
