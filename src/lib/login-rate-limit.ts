import { prisma } from "@/lib/db";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function normalizeIdentifier(identifier: string) {
  return identifier.trim().toLowerCase();
}

export async function checkLoginRateLimit(identifier: string) {
  const key = normalizeIdentifier(identifier);
  const attempt = await prisma.loginAttempt.findUnique({ where: { identifier: key } });
  if (!attempt) return false;

  if (attempt.blockedUntil && attempt.blockedUntil > new Date()) return true;

  if (attempt.windowStartedAt.getTime() + WINDOW_MS <= Date.now()) {
    await prisma.loginAttempt.deleteMany({ where: { identifier: key } });
    return false;
  }

  return attempt.failedAttempts >= MAX_FAILED_ATTEMPTS;
}

export async function recordFailedLogin(identifier: string) {
  const key = normalizeIdentifier(identifier);
  const now = new Date();
  const existing = await prisma.loginAttempt.findUnique({ where: { identifier: key } });

  if (!existing || existing.windowStartedAt.getTime() + WINDOW_MS <= now.getTime()) {
    await prisma.loginAttempt.upsert({
      where: { identifier: key },
      create: { identifier: key, failedAttempts: 1, windowStartedAt: now },
      update: {
        failedAttempts: 1,
        windowStartedAt: now,
        blockedUntil: null,
      },
    });
    return;
  }

  const failedAttempts = existing.failedAttempts + 1;
  await prisma.loginAttempt.update({
    where: { identifier: key },
    data: {
      failedAttempts,
      blockedUntil:
        failedAttempts >= MAX_FAILED_ATTEMPTS
          ? new Date(now.getTime() + WINDOW_MS)
          : null,
    },
  });
}

export async function clearLoginAttempts(identifier: string) {
  await prisma.loginAttempt.deleteMany({
    where: { identifier: normalizeIdentifier(identifier) },
  });
}
