# Use BuildKit for better caching and performance
# syntax=docker/dockerfile:1.4

# Base stage
FROM node:24.11.1-alpine3.21 AS base

# All deps stage
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# Production-only deps stage
FROM base AS production-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev

# Install pino-pretty
RUN --mount=type=cache,target=/root/.npm \
    npm install pino-pretty

# Build stage
FROM base AS build
WORKDIR /app
COPY --from=deps /app/node_modules /app/node_modules
COPY . .
RUN node ace build

# Production stage
FROM base
ARG PORT
ENV TZ=UTC \
    HOST=0.0.0.0 \
    LOG_LEVEL=info \
    NODE_ENV=production \
    PORT=$PORT
WORKDIR /app
COPY --from=production-deps /app/node_modules /app/node_modules
COPY --from=build /app/build /app
EXPOSE 8080
CMD ["node", "./bin/server.js"]
