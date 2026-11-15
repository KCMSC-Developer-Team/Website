-- Published date and Apply link for vacancies.
ALTER TABLE "Career"
  ADD COLUMN "publishedAt" TIMESTAMP(3),
  ADD COLUMN "applyUrl" TEXT;

-- Existing vacancies: use their creation date as the published date.
UPDATE "Career"
SET "publishedAt" = "createdAt"
WHERE "publishedAt" IS NULL;
