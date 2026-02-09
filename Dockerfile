# Reusable Dockerfile for all web apps
# Build with: docker build --build-arg APP_NAME=registry-home -t registry-home .

# Build stage
FROM node:22-slim AS builder

ARG APP_NAME
ENV APP_NAME=${APP_NAME}
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

WORKDIR /app

# Copy workspace config files
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./

# Copy shared packages/layers
COPY packages ./packages

# Copy the specific app
COPY web/${APP_NAME} ./web/${APP_NAME}

# Copy the app's .env file if it exists
COPY web/${APP_NAME}/.env ./web/${APP_NAME}/.env

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build the app
WORKDIR /app/web/${APP_NAME}
RUN pnpm build

# Production stage
FROM node:22-slim AS production

ARG APP_NAME
ENV NODE_ENV=production
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

WORKDIR /app

# Copy built output from builder
COPY --from=builder /app/web/${APP_NAME}/.output ./.output

# Cloud Run uses PORT env variable (default 8080)
ENV PORT=8080
# Enable verbose logging for Cloud Run
ENV NITRO_LOG_LEVEL=4
EXPOSE 8080

# Start the Nuxt server with source maps enabled for better error logging
CMD ["node", "--enable-source-maps", ".output/server/index.mjs"]
