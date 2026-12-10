CREATE TYPE "ComplaintCategory" AS ENUM (
  'HARASSMENT',
  'TEACHER_RELATED',
  'STAFF_RELATED',
  'MISCONDUCT',
  'DISCRIMINATION',
  'ACADEMIC_ISSUE',
  'SERVICE_RELATED',
  'ADMINISTRATIVE_ISSUE',
  'SAFETY_CONCERN',
  'OTHER'
);

CREATE TYPE "ComplaintStatus" AS ENUM (
  'NEW',
  'UNDER_REVIEW',
  'INVESTIGATING',
  'RESOLVED',
  'DISMISSED'
);

CREATE TYPE "ComplaintPriority" AS ENUM (
  'LOW',
  'NORMAL',
  'HIGH',
  'URGENT'
);

CREATE TYPE "ComplaintActivityType" AS ENUM (
  'STATUS_CHANGED',
  'PRIORITY_CHANGED',
  'NOTE_ADDED',
  'ARCHIVED',
  'RESTORED',
  'RESOLUTION_UPDATED'
);

CREATE TABLE "Complaint" (
  "id" TEXT NOT NULL,
  "referenceId" TEXT NOT NULL,
  "category" "ComplaintCategory" NOT NULL,
  "subject" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "locationDepartment" TEXT,
  "incidentAt" TIMESTAMP(3),
  "involvedPeople" TEXT,
  "additionalInfo" TEXT,
  "status" "ComplaintStatus" NOT NULL DEFAULT 'NEW',
  "priority" "ComplaintPriority" NOT NULL DEFAULT 'NORMAL',
  "isArchived" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Complaint_referenceId_key" ON "Complaint"("referenceId");
CREATE INDEX "Complaint_status_createdAt_idx" ON "Complaint"("status", "createdAt");
CREATE INDEX "Complaint_priority_createdAt_idx" ON "Complaint"("priority", "createdAt");
CREATE INDEX "Complaint_category_createdAt_idx" ON "Complaint"("category", "createdAt");
CREATE INDEX "Complaint_isArchived_createdAt_idx" ON "Complaint"("isArchived", "createdAt");
CREATE INDEX "Complaint_incidentAt_idx" ON "Complaint"("incidentAt");

CREATE TABLE "ComplaintAttachment" (
  "id" TEXT NOT NULL,
  "complaintId" TEXT NOT NULL,
  "originalName" TEXT NOT NULL,
  "storedName" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ComplaintAttachment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ComplaintAttachment_storedName_key" ON "ComplaintAttachment"("storedName");
CREATE INDEX "ComplaintAttachment_complaintId_idx" ON "ComplaintAttachment"("complaintId");

ALTER TABLE "ComplaintAttachment"
  ADD CONSTRAINT "ComplaintAttachment_complaintId_fkey"
  FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ComplaintNote" (
  "id" TEXT NOT NULL,
  "complaintId" TEXT NOT NULL,
  "authorId" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ComplaintNote_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ComplaintNote_complaintId_createdAt_idx" ON "ComplaintNote"("complaintId", "createdAt");
CREATE INDEX "ComplaintNote_authorId_idx" ON "ComplaintNote"("authorId");

ALTER TABLE "ComplaintNote"
  ADD CONSTRAINT "ComplaintNote_complaintId_fkey"
  FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ComplaintNote"
  ADD CONSTRAINT "ComplaintNote_authorId_fkey"
  FOREIGN KEY ("authorId") REFERENCES "User"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "ComplaintActivity" (
  "id" TEXT NOT NULL,
  "complaintId" TEXT NOT NULL,
  "actorId" TEXT NOT NOT NULL,
  "type" "ComplaintActivityType" NOT NULL,
  "details" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "ComplaintActivity_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ComplaintActivity_complaintId_createdAt_idx" ON "ComplaintActivity"("complaintId", "createdAt");
CREATE INDEX "ComplaintActivity_actorId_idx" ON "ComplaintActivity"("actorId");

ALTER TABLE "ComplaintActivity"
  ADD CONSTRAINT "ComplaintActivity_complaintId_fkey"
  FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ComplaintActivity"
  ADD CONSTRAINT "ComplaintActivity_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "User"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
