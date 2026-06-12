-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN     "isManualClosed" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "openingHours" JSONB;
