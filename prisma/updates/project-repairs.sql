-- Apply to an existing Noor Immo PostgreSQL database using prisma db execute.
BEGIN;
CREATE TYPE "RepairRequestStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'COMPLETED');
CREATE TABLE "project_repair_requests" (
  "id" TEXT PRIMARY KEY,
  "projectId" TEXT NOT NULL REFERENCES "developer_projects"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "notes" TEXT,
  "estimatedCost" INTEGER NOT NULL CHECK ("estimatedCost" >= 0),
  "actualCost" INTEGER CHECK ("actualCost" >= 0),
  "status" "RepairRequestStatus" NOT NULL DEFAULT 'OPEN',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL
);
CREATE INDEX "project_repair_requests_projectId_status_idx" ON "project_repair_requests"("projectId", "status");
COMMIT;
