# Build from the repository root: docker build -f apps/web-app/Dockerfile .
FROM node:26-alpine AS build
RUN npm install --global pnpm@12.29.0
WORKDIR /repo
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store --mount=type=cache,id=pnpm-cache,target=/root/.cache/pnpm \
    pnpm install --frozen-lockfile --store-dir /pnpm/store --filter "@tixora/web-app..." --filter "."
RUN pnpm --filter @tixora/web-app build

FROM node:26-alpine
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3004
WORKDIR /app
# Files stay owned by root: the node user can read the code but not change it.
COPY --from=build /repo/apps/web-app/.next/standalone ./
COPY --from=build /repo/apps/web-app/.next/static ./apps/web-app/.next/static
# Standalone output leaves out public/ (the hero video).
COPY --from=build /repo/apps/web-app/public ./apps/web-app/public
# The one writable folder: Next.js caches optimized images here. Without it every image is re-encoded.
RUN mkdir -p apps/web-app/.next/cache && chown node:node apps/web-app/.next/cache
USER node
EXPOSE 3004
CMD ["node", "apps/web-app/server.js"]
