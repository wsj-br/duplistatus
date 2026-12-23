# duplistatus Dockerfile

FROM node:lts-alpine AS base

# pnpm 11+ defaults verify-deps-before-run to "install". After COPY --from=deps,
# node_modules lives on a lower overlayfs layer, so that auto-install fails with
# EXDEV (Cross-device link / pacquet-stage). The image install is authoritative.
ENV PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false \
    CI=true

# ------------------------------------------------------------
# Install dependencies only when needed
# ------------------------------------------------------------
FROM base AS deps

# Install build dependencies needed for native modules (better-sqlite3)
RUN apk add --no-cache libc6-compat tzdata icu-libs icu-data-full python3 make g++

WORKDIR /app

# Copy workspace configuration files (docs package.json keeps the workspace valid)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .pnpmfile.cjs ./
COPY documentation/package.json ./documentation/package.json
COPY packages/domutils-compat ./packages/domutils-compat

# Install pnpm matching packageManager (build-only; not copied to runner)
RUN npm install -g --allow-scripts=pnpm "pnpm@$(node -e "console.log(require('./package.json').packageManager.split('@')[1])")"

# Frozen lockfile for the whole workspace (docs is a member; the image does not build Docusaurus)
RUN pnpm install --frozen-lockfile

# ------------------------------------------------------------
# Build the application with standalone output
# ------------------------------------------------------------
FROM base AS builder

# Install build dependencies needed for native modules
RUN apk add --no-cache libc6-compat python3 make g++

WORKDIR /app

COPY package.json ./
RUN npm install -g --allow-scripts=pnpm "pnpm@$(node -e "console.log(require('./package.json').packageManager.split('@')[1])")"

# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source code and configuration files
COPY . .

# Disable telemetry during the build
ENV NEXT_TELEMETRY_DISABLED=1

# Build the application (standalone output will be in .next/standalone)
RUN --mount=type=cache,id=next-cache,target=/app/.next/cache \
    mkdir -p /app/data && pnpm run build

# Bundle cron service into a single JS file for production runtime
# This avoids needing a separate full node_modules in the runner image.
RUN npm install -g --allow-scripts=esbuild esbuild@0.25.1 && NODE_PATH=/usr/local/lib/node_modules node scripts/bundle-cron-service.cjs

# ------------------------------------------------------------
# Production image - minimal runtime environment
# ------------------------------------------------------------
FROM base AS runner

# Install only runtime dependencies (no build tools)
RUN apk add --no-cache curl tzdata icu-libs icu-data-full tini sqlite

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Unset npm config environment variables to prevent warnings
# These are set by pnpm or inherited from base image but not recognized by npm
ENV npm_config_verify-deps-before-run= \
    npm_config_npm-globalconfig= \
    npm_config__jsr-registry=

ENV VERSION=1.6.0 \
    PORT=9666 \
    HOSTNAME=0.0.0.0 \
    CRON_PORT=9667 \
    TZ=Europe/London
    
WORKDIR /app

# Use the existing 'node' user from base image (UID 1000) for compatibility with existing volumes
# The node:lts-alpine base image already includes a 'node' user with UID 1000
# This ensures existing Docker volumes created with previous versions remain accessible

# Copy standalone output from Next.js build (includes minimal production node_modules)
# Standalone output automatically includes only production dependencies that are actually used
COPY --chown=node:node --from=builder /app/.next/standalone ./

# Copy static files (standalone doesn't include .next/static)
COPY --chown=node:node --from=builder /app/.next/static ./.next/static

# Copy public files
COPY --chown=node:node --from=builder /app/public ./public

# Copy bundled cron service
COPY --chown=node:node --from=builder /app/dist ./dist

# Copy shell scripts with execute permissions
COPY --chown=node:node --chmod=755 docker-entrypoint.sh /app/docker-entrypoint.sh
COPY --chown=node:node --chmod=755 admin-recovery /app/admin-recovery
COPY --chown=node:node --from=builder /app/scripts/peer-ip.cjs /app/scripts/peer-ip.cjs

# Create data directory & adjust permissions
# Use node:node to match existing volume ownership (UID 1000)
RUN mkdir -p /app/data && chown -R node:node /app/data

## create a build timestamp file
RUN echo "$(date +'%Y-%m-%d %H:%M:%S%z')" > /app/build-timestamp.txt

# Labels
LABEL org.opencontainers.image.source=https://github.com/wsj-br/duplistatus
LABEL org.opencontainers.image.description="duplistatus Container Image"
LABEL org.opencontainers.image.licenses=Apache-2.0

USER node

EXPOSE 9666 9667

# Define the health check
HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=40s \
  CMD curl -f -s http://localhost:9666/api/health || exit 1

# Use tini as entrypoint to properly forward signals to child processes
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["/app/docker-entrypoint.sh"]
