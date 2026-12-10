# Atlantic Systems · Cybersecurity & Engineering — website

Astro static site (`apps/web`) with Payload 3 as the editor (`apps/cms`). See `atlantic-systems-website-brief.md`, `GLOSSARY.md` and `docs/adr/`.

1. Node 26 and pnpm 12 (`npm i -g pnpm@12`), Docker.
2. `cp .env.example .env` and set `PAYLOAD_SECRET`.
3. `pnpm install && pnpm db:up`
4. `pnpm --filter cms seed`
5. `pnpm dev` — editor on http://localhost:3001/admin, site on http://localhost:4321/en/
6. `pnpm test` for unit tests, `pnpm e2e` for the full build check.
