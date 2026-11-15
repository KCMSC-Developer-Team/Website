# KCMSC Website deployment preparation

This repository is intended to be built by GitHub Actions and run by Coolify as a prebuilt Docker image. The image listens on port 3000 and expects a persistent bind mount at `/var/lib/kcmsc/storage`, with `KCMSC_STORAGE_DIR=/var/lib/kcmsc/storage`.

## Important validation gates before production

1. Ensure `package-lock.json` is committed and generated from the current `package.json` (`npm ci` must pass).
2. Resolve the Prisma CLI/client major-version mismatch and confirm `prisma generate` works with the checked-in schema. Do not run production migrations until migration history is reconciled.
3. Review the duplicate migration at `prisma/prisma/migrations/20261005120000_add_career_applications/migration.sql`. It is not in Prisma's standard migration directory and must not be copied or executed blindly.
4. Build and smoke-test the image in CI before configuring Coolify.
5. In Coolify, deploy the GHCR image using an immutable commit-SHA tag, container port 3000, and a persistent host bind mount from `/var/lib/kcmsc/storage` to the same container path.
6. Create the host directory and assign ownership to UID/GID 1001, matching the non-root container user.
7. Configure Neon connection settings only in the Coolify runtime environment. The build workflow uses a disposable placeholder solely for build-time Prisma generation.

The Dockerfile uses Next.js standalone output and does not compile on the VPS. No EMS resource, container, volume, network, database, or proxy configuration is modified by these files.
