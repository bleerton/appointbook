-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "actualDuration" INTEGER,
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "rejectionReason" TEXT;

-- CreateTable
CREATE TABLE "work_periods" (
    "id" TEXT NOT NULL,
    "dayOfWeek" INTEGER NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "businessId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_periods_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "work_periods_businessId_idx" ON "work_periods"("businessId");

-- CreateIndex
CREATE INDEX "work_periods_dayOfWeek_idx" ON "work_periods"("dayOfWeek");

-- AddForeignKey
ALTER TABLE "work_periods" ADD CONSTRAINT "work_periods_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
