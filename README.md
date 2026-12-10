# Atlantic Systems · Cybersecurity & Engineering — website

Astro static site (`apps/web`) with Payload 3 as the editor (`apps/cms`). See `atlantic-systems-website-brief.md`, `GLOSSARY.md` and `docs/adr/`.

1. Node 26 and pnpm 12 (`npm i -g pnpm@12`), Docker.
2. `cp .env.example .env` and set `PAYLOAD_SECRET`.
3. `pnpm install && pnpm db:up`
4. `pnpm --filter cms seed`
5. `pnpm dev` — editor on http://localhost:3001/admin, site on http://localhost:4321/en/
6. `pnpm test` for unit tests, `pnpm e2e` for the full build check.

## Deploy (TriCore on `home`, or any Docker host)

`compose.yaml` runs the whole site: `db` (PostgreSQL 16), `cms` (Payload; applies migrations and seeds a brand-new database on start), `builder` (builds the static site once the editor answers, then again on every publish) and `web` (Caddy: the site, with `/admin`, `/api/*` and `/_next/*` passed to Payload). Only `web` exposes a port.

Set these variables (TriCore: project → Variables): `DB_PASSWORD`, `PAYLOAD_SECRET`, `REBUILD_WEBHOOK_SECRET` (secret), and `SITE_URL` (default `http://atlanticsystems-web.lab`). The first account created at `/admin` becomes the admin.
