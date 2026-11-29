# KCMSC Website deployment preparation

This repository is intended to be built by GitHub Actions and run by Coolify as a prebuilt Docker image. The image listens on port 3000 and expects a persistent bind mount at `/var/lib/kcmsc/storage`, with `KCMSC_STORAGE_DIR=/var/lib/kcmsc/storage`.

Notice and site pop-up images use `NEXT_PUBLIC_NOTICE_IMAGE_ORIGIN` when configured. Otherwise, local development resolves VPS uploads through `https://update.kcmsc.edu.bd`, while production uses `NEXT_PUBLIC_APP_URL`.

## Notice email subscriptions

The public notices page and homepage collect email addresses only after the visitor checks the consent box. Subscribers are stored in Resend and added to a segment named `Website Subscribers`. A successful subscription sends a bilingual confirmation email with an unsubscribe button; the signed unsubscribe link updates the contact's Resend subscription status. Keep `AUTH_SECRET` stable across deployments so previously sent unsubscribe links remain valid. Notice broadcasts also include Resend's unsubscribe link.

Configure these values in the local environment and the Coolify runtime environment:

- `RESEND_API_KEY`: a private Resend API key with permission to send emails and manage contacts, segments, and broadcasts.
- `RESEND_SEGMENT_ID`: the ID of the Resend segment named `Website Subscribers`.
- `RESEND_FROM_EMAIL`: a sender address on a verified Resend domain, optionally formatted as `K C Model School <notices@example.edu>`. The domain must match the verified domain in Resend; `resend.dev` addresses are limited to testing with your own account email.
- `NEXT_PUBLIC_APP_URL`: the canonical HTTPS website URL used in notice email links.

Publishing a draft notice sends a bilingual Resend broadcast with its public images. Editing a notice that is already published does not resend it. The admin notices list provides a safe retry/check action; an existing broadcast is detected by its notice ID so an already-sent notice is not sent twice.

## Important validation gates before production

1. Ensure `package-lock.json` is committed and generated from the current `package.json` (`npm ci` must pass).
2. Resolve the Prisma CLI/client major-version mismatch and confirm `prisma generate` works with the checked-in schema. Do not run production migrations until migration history is reconciled.
3. Review the duplicate migration at `prisma/prisma/migrations/20261005120000_add_career_applications/migration.sql`. It is not in Prisma's standard migration directory and must not be copied or executed blindly.
4. Build and smoke-test the image in CI before configuring Coolify.
5. In Coolify, deploy the GHCR image using an immutable commit-SHA tag, container port 3000, and a persistent host bind mount from `/var/lib/kcmsc/storage` to the same container path.
6. Create the host directory and assign ownership to UID/GID 1001, matching the non-root container user.
7. Configure Neon connection settings only in the Coolify runtime environment. The build workflow uses a disposable placeholder solely for build-time Prisma generation.

The Dockerfile uses Next.js standalone output and does not compile on the VPS. No EMS resource, container, volume, network, database, or proxy configuration is modified by these files.
