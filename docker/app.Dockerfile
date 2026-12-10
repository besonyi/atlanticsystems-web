# One image definition for the deployment's two Node services (see compose.yaml):
#   target cms      the Payload editor (Next.js), built here
#   target builder  builds the static Astro site from the editor and rebuilds on publish
FROM node:26-slim AS base
ENV CI=true NEXT_TELEMETRY_DISABLED=1 ASTRO_TELEMETRY_DISABLED=1
RUN npm install -g pnpm@12.28.0 && mkdir /app && chown node:node /app
USER node
WORKDIR /app
COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY --chown=node:node apps/cms/package.json apps/cms/
COPY --chown=node:node apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile
COPY --chown=node:node . .

FROM base AS cms
ENV NODE_ENV=production
# Placeholders for the build only; the real values come from the deployment's variables.
RUN PAYLOAD_SECRET=build-only DATABASE_URI=postgres://build@127.0.0.1:1/none pnpm --filter cms build \
  && mkdir -p apps/cms/media apps/cms/private
WORKDIR /app/apps/cms
CMD ["sh", "/app/docker/cms-start.sh"]

FROM base AS builder
USER root
RUN mkdir /site && chown node:node /site
USER node
WORKDIR /app/apps/web
CMD ["node", "rebuild/main.mjs"]
