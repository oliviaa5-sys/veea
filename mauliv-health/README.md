# Mauliv Health

The marketing site for Mauliv's healthcare intelligence and medical research work. This is a
standalone Next.js app, deployed on its own as **mauliv.com** (see "Deployment" in the root
`README.md`). It shares the Mauliv brand with the main site but has no shared code with it.

## Run it

Needs Node.js 22.13 or newer.

```sh
cd mauliv-health
npm install
npm run dev      # http://localhost:3001 (the main site uses 3000, so both can run at once)
npm run build
npm run start
```

## What's here

| Path | What it is |
| --- | --- |
| `app/page.tsx` | The whole homepage: hero, Our focus, Research, About |
| `app/layout.tsx` | Fonts (Geist) and page metadata |
| `app/globals.css` | The brand system, copied from the main site and scoped to `.health` |
| `components/Nav.tsx`, `Footer.tsx`, `Logo.tsx` | Header, footer and the Mauliv mark |
| `components/HeroGlobe.tsx` | The hero globe (WebGL), facing Africa, with signals flying between it and the network behind the headline. Settings, such as which way it faces, are at the top of the file |
| `components/HeroBackground.tsx`, `lib/shader.ts` | The starry "midnight fold" background behind the hero |
| `components/Announce.tsx` | Announcement bar, switched off for now. To bring it back, uncomment its two lines in `app/page.tsx` |
| `lib/site.ts` | The address behind both "About us" links: the company page on the main site |
| `components/FooterBackground.tsx` | The slow indigo gradient behind the footer, same as the main site |
| `components/globe-map.ts` | The globe's land, as an even grid of triangles, with Africa marked as the place signals land (Natural Earth, public domain) |

## Styling

The look matches the main Mauliv site: Geist fonts (serif headlines, sans body, mono labels),
the same colours (`--night #101329`, `--violet #b9a9ff`, `--accent #4e3bc5`, `--lime #d9f99d`),
and the square, outlined look. Everything is scoped to the `.health` wrapper in `app/globals.css`.

Type sizes, spacing and breakpoints are the main site's too. The sizes sit together at the top of
`app/globals.css` (`--t-hero`, `--t-section`, `--t-title`, `--t-lead`). On the main site the final values
come from three files read together: `app/globals.css`, `app/square.css` and `components/home/home.css`.

To soften the square corners, raise `--curve` in `app/globals.css` (0 is square, 1 is rounded) —
the same control the main site uses.

The brand tokens are duplicated here on purpose, so this app deploys on its own. If the two sites'
brands drift apart and you want one source of truth, the next step is a shared package in an
`apps/` + `packages/` monorepo (see the root README).

## Content note

The research questions and focus areas are placeholders written for the current pre-launch stage.
There are no study results yet. "Get in touch" opens an email draft to `hello@mauliv.com`; there is
no form backend.
