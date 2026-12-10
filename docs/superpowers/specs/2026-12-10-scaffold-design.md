# Scaffold: design

Approved by Catalin on 2026-12-10. The requirements come from `atlantic-systems-website-brief.md`. The terms are in `GLOSSARY.md`, and the hard-to-reverse choices are in `docs/adr/0001`–`0003`.

## Intent

Give Catalin a working base to build the real pages on, so that Astro + Payload can run on a test address by 18 Dec 2026. The scaffold sets the structure, content types, languages, colours and fonts. It does not design any page: Catalin owns the look.

## Goals

- One pnpm workspace with `apps/web` (Astro, static output) and `apps/cms` (Payload 3 on Next.js, PostgreSQL 16). A single command runs both locally.
- Four languages: `en` (default), `ro`, `ru`, `fr`, with English path segments, no fallback to English, and `/` going to `/en/` (ADR 0002).
- The content types for every page in the brief, named as in the glossary.
- A stub route for every page in the brief, with a shared layout: header nav, a **Book a call** button to Cal.com, a language switcher, hreflang tags, and a footer that shows "Atlantic Systems · Cybersecurity & Engineering" and hello@atlanticsystems.eu.
- Admin security: login lockout and roles. Submissions (enquiries, incident reports, applications, CVs) can't be read without logging in.
- Publishing in Payload calls a rebuild webhook.
- `security.txt` and `.env.example`, with no secrets in the repository.

## Added on 2026-12-10

Catalin asked for the design skill (`/design-taste-frontend`). Plan Task 7 designs the home page and the Cybersecurity service-area page under the skill's tech rules, with the brief's own colours. Catalin reviews and decides.

## Non-goals (later work)

- Designs of the other pages, and final copy outside the two designed pages.
- The form endpoints, SES email and spam protection. The collections exist now; the endpoints don't.
- VPS deploy, the Caddy configuration and the program that receives the rebuild webhook.
- Analytics (PostHog).

## Anti-goals

- Invented content: seed data uses only facts from the brief.
- English text under a non-English address.
- A site that builds "successfully" with no content because the editor was unreachable.
- Anything that touches the VPS's other projects or ports.

## Approaches

- **Chosen:** one repository with a static Astro site and a separate Payload app (ADR 0001).
- Rejected: one Next.js app for both (no longer a static site); two repositories (content types kept in sync by hand).

## Decisions taken in the conversation

| Topic | Decision |
| --- | --- |
| Services | Service area (3) and Service (sub-pages); "capability" is not used |
| Government & Defence | A service page and an industry page with different jobs, linked to each other |
| Enquiries | Kept: a form on the Contact page below Cal.com, stored in Payload and emailed to hello@ (emailing comes later) |
| Missing language | Not published in that language; the switcher and hreflang leave it out |
| Addresses | English path segments in every language |
| Admin and forms | Admin on `cms.`; forms post to the main domain at `/api/forms/*` through Caddy |
| Root `/` | Always `/en/` |
| Products | A Product content type; Iris Defence is its only entry |
| Partners and press | Partner and Press mention types with a `showOnSite` switch that starts off |
| Article byline | The leader who approved the article; publishing is refused without one |

## Calls left to the builder (Claude's, marked so Catalin can check)

- Roles are `admin` and `editor`. Admins manage users and read submissions; editors edit content only.
- Lockout: 5 failed logins lock the account for 15 minutes.
- Local Postgres runs on port 5434, the CMS dev server on 3001 and the web dev server on 4321.
- Placeholder font: Inter Variable, which includes Latin and Cyrillic. Catalin may replace it.
