-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "customerName" TEXT,
ALTER COLUMN "plateNumber" DROP NOT NULL;
