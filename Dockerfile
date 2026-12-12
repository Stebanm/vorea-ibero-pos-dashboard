# syntax=docker/dockerfile:1.7

# Imagen de producción del panel. Se construye en tres etapas para que la
# final lleve solo la salida `standalone` de Next, sin pnpm, sin código fuente
# y sin las dependencias de desarrollo.
#
#   docker build \
#     --build-arg NEXT_PUBLIC_API_URL=https://api.midominio.com \
#     --build-arg NEXT_PUBLIC_PRODUCT_IMAGES_ORIGIN=https://cdn.midominio.com \
#     -t hub-saas-dashboard .
#
#   docker run -p 3000:3000 -e API_INTERNAL_URL=http://api:8000 hub-saas-dashboard

ARG NODE_VERSION=24.16.0
ARG PNPM_VERSION=12.11.2


# ---------------------------------------------------------------------------
# Base común: Node en Alpine con pnpm activado por corepack.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS base

ARG PNPM_VERSION
ENV PNPM_HOME=/pnpm \
    NEXT_TELEMETRY_DISABLED=1
ENV PATH=$PNPM_HOME:$PATH

RUN corepack enable && corepack prepare pnpm@${PNPM_VERSION} --activate

WORKDIR /app


# ---------------------------------------------------------------------------
# Dependencias. Va aparte para que Docker reutilice esta capa mientras el
# lockfile no cambie, y el almacén de pnpm vive en una caché de BuildKit que
# sobrevive entre builds sin quedar dentro de la imagen.
# ---------------------------------------------------------------------------
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm config set store-dir /pnpm/store \
    && pnpm install --frozen-lockfile


# ---------------------------------------------------------------------------
# Build. Las variables `NEXT_PUBLIC_*` se fijan aquí y no al arrancar el
# contenedor: Next las incrusta en el JavaScript del navegador durante el
# build, y `next.config.ts` lee el origen de las fotos para declarar
# `images.remotePatterns`. Cambiarlas exige reconstruir la imagen.
# ---------------------------------------------------------------------------
FROM base AS builder

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_PRODUCT_IMAGES_ORIGIN
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
    NEXT_PUBLIC_PRODUCT_IMAGES_ORIGIN=${NEXT_PUBLIC_PRODUCT_IMAGES_ORIGIN} \
    NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN pnpm build


# ---------------------------------------------------------------------------
# Runtime. Solo el servidor mínimo de Next, sus estáticos y `public/`.
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS runner

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

WORKDIR /app

# El usuario `node` ya viene en la imagen oficial. Los archivos se copian a su
# nombre porque el optimizador de imágenes escribe su caché en `.next/cache`.
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node

EXPOSE 3000

# `server.js` ya atiende SIGTERM y SIGINT, así que puede ir como PID 1 y el
# contenedor se detiene limpio con `docker stop`.
CMD ["node", "server.js"]
