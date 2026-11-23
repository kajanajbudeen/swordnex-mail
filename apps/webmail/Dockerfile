# ============================================================================
# SWORDNEX MAIL — WEBMAIL FRONTEND DOCKERFILE
# Multi-stage production build (Node.js 20 -> Nginx Alpine)
# ============================================================================

# Stage 1: Build Frontend
FROM node:20-alpine AS builder

WORKDIR /app
RUN npm install -g pnpm@12.18.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json turbo.json .npmrc ./
COPY packages ./packages
COPY services/api ./services/api
COPY apps/webmail ./apps/webmail

RUN pnpm approve-builds --all
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @swordnex/shared-types build
RUN pnpm --filter @swordnex/validation build
RUN pnpm --filter @swordnex/webmail build

# Stage 2: Serve via Nginx
FROM nginx:alpine

COPY --from=builder /app/apps/webmail/dist /usr/share/nginx/html
COPY apps/webmail/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
