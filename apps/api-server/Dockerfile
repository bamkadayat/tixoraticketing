# Build from the repository root: docker build -f apps/api-server/Dockerfile .
FROM node:26-alpine AS base
RUN npm install --global pnpm@12.29.0
WORKDIR /repo
COPY . .

# Full install so packages/db can run prisma generate.
FROM base AS build
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store --mount=type=cache,id=pnpm-cache,target=/root/.cache/pnpm \
    pnpm install --frozen-lockfile --store-dir /pnpm/store --filter "@tixora/api-server..."

# Production dependencies only; the generated Prisma client comes from the build stage.
# Files stay owned by root: the node user can read the code but not change it.
FROM base
ENV NODE_ENV=production PORT=4000
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store --mount=type=cache,id=pnpm-cache,target=/root/.cache/pnpm \
    pnpm install --frozen-lockfile --store-dir /pnpm/store --prod --ignore-scripts --filter "@tixora/api-server..."
COPY --from=build /repo/packages/db/src/generated ./packages/db/src/generated
USER node
WORKDIR /repo/apps/api-server
EXPOSE 4000
CMD ["node", "src/server.ts"]
