# ==========================================
# Stage 1: Build stage
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

# Enable pnpm
RUN npm install -g pnpm@10

# Install dependencies with layer caching
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* ./
RUN pnpm install --frozen-lockfile

# Адрес API здесь не нужен: фронтенд ходит на относительный /api/v1,
# а на бэкенд его проксирует nginx (см. BACKEND_URL в runner-стадии).
# Copy source code and build production assets
COPY . .
# Public client configuration only. Never pass passwords or tokens as build args.
ARG VITE_API_URL=/api/v1
ARG VITE_POSTHOG_KEY=
ARG VITE_POSTHOG_HOST=https://eu.i.posthog.com
RUN VITE_API_URL="$VITE_API_URL" VITE_POSTHOG_KEY="$VITE_POSTHOG_KEY" VITE_POSTHOG_HOST="$VITE_POSTHOG_HOST" pnpm run build

# ==========================================
# Stage 2: Production runtime stage
# ==========================================
FROM nginx:1.27-alpine AS runner

# Runtime env. Читается nginx при старте контейнера (envsubst),
# поэтому смена адреса бэкенда не требует пересборки образа.
ENV BACKEND_URL=http://host.docker.internal:8080

# Remove default nginx static files
RUN rm -rf /usr/share/nginx/html/*

# Copy compiled assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Официальный образ nginx подставит BACKEND_URL в шаблон при старте
# и положит результат в /etc/nginx/conf.d/default.conf
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Expose standard HTTP port
EXPOSE 80

# Healthcheck for container orchestration
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
