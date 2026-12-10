# Static Astro site and Payload editor in one repository

The public site is built by Astro as static HTML (`apps/web`), and Payload 3 runs separately on Next.js as the content editor (`apps/cms`). Both live in one pnpm workspace. Static output keeps pages fast and keeps visitors away from the database. One repository means the content types and the pages that read them change together in a single commit.

## Considered Options

- **One Next.js app serving both the site and Payload:** rejected because it puts the public site on a running server next to the database, which goes against the static-site requirement.
- **Two repositories:** rejected because the content types would have to be kept in sync across them by hand.
