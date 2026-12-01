# Builds the Remix site from the pnpm workspace. Build from the repository root:
#   docker build -f site/Dockerfile .
FROM node:24-slim AS base
ARG CI=true

# pnpm, matching the root package.json's packageManager
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN npm install -g pnpm@12.16.1

# The site's dependencies, from the workspace lockfile (other packages aren't installed)
FROM base AS deps
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
# Used by the root package's prepare script (does nothing in CI)
COPY .husky/install.mjs .husky/install.mjs
COPY site/package.json site/package.json
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile --filter site

# Build the Remix app
FROM deps AS builder
COPY site site
RUN pnpm --filter site build

# Production dependencies only, as a standalone folder
FROM deps AS prod-deps
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm --filter site deploy --prod --legacy /prod/site

FROM base AS runner
WORKDIR /app
# Run as a system user
RUN addgroup --system --gid 1001 remix && \
    adduser --system --uid 1001 remix --home /remix
USER remix
COPY --from=prod-deps --chown=remix:remix /prod/site/node_modules /app/node_modules
COPY --from=prod-deps --chown=remix:remix /prod/site/package.json /app/package.json
COPY --from=builder --chown=remix:remix /repo/site/build /app/build
COPY --from=builder --chown=remix:remix /repo/site/public /app/public

CMD [ "pnpm", "start" ]
