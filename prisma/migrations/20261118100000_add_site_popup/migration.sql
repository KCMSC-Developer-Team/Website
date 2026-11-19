-- CreateTable
CREATE TABLE "SitePopup" (
    "id" TEXT NOT NULL DEFAULT 'site-popup',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "imageUrl" TEXT,
    "ctaLabelEn" TEXT,
    "ctaLabelBn" TEXT,
    "ctaUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SitePopup_pkey" PRIMARY KEY ("id")
);
