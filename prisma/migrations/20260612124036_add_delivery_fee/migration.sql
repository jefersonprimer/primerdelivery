-- AlterTable
ALTER TABLE "Restaurant" ADD COLUMN     "deliveryFee" DECIMAL(65,30) NOT NULL DEFAULT 0,
ADD COLUMN     "freeDeliveryThreshold" DECIMAL(65,30);
