# Production image for KCMSC Website.
# Build in CI; Coolify only pulls/runs the resulting image.
FROM node:22-bookworm-slim AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
WORKDIR /app

# Prisma's native query engine requires OpenSSL on Debian-based images.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && groupadd --system --gid 1001 nextjs \
 && useradd --system --uid 1001 --gid nextjs nextjs \
 && mkdir -p /var/lib/kcmsc/storage \
 && chown -R nextjs:nextjs /var/lib/kcmsc

COPY --chown=nextjs:nextjs .next/standalone ./
COPY --chown=nextjs:nextjs .next/static ./.next/static
COPY --chown=nextjs:nextjs public ./public

# Uploaded files must be mounted from the VPS at /var/lib/kcmsc/storage.
ENV KCMSC_STORAGE_DIR=/var/lib/kcmsc/storage
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
