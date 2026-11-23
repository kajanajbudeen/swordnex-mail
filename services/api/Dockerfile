# ============================================================================
# SWORDNEX MAIL — BACKEND REST API DOCKERFILE
# Multi-stage production build
# ============================================================================

FROM node:20-alpine AS builder

WORKDIR /app
RUN npm install -g pnpm@12.18.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json turbo.json .npmrc ./
COPY packages ./packages
COPY services/api ./services/api

RUN pnpm approve-builds --all
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @swordnex/shared-types build
RUN pnpm --filter @swordnex/configuration build
RUN pnpm --filter @swordnex/validation build
RUN pnpm --filter @swordnex/api build

# Stage 2: Production runner
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
RUN npm install -g pnpm@12.18.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json .npmrc ./
COPY packages ./packages
COPY services/api ./services/api
COPY --from=builder /app/packages/shared-types/dist ./packages/shared-types/dist
COPY --from=builder /app/packages/configuration/dist ./packages/configuration/dist
COPY --from=builder /app/packages/validation/dist ./packages/validation/dist
COPY --from=builder /app/services/api/dist ./services/api/dist

RUN pnpm approve-builds --all
RUN pnpm install --prod --frozen-lockfile

EXPOSE 4000

CMD ["node", "services/api/dist/main.js"]
