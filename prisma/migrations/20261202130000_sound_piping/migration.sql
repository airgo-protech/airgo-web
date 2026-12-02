-- AlterTable
ALTER TABLE "ProductSpec" ADD COLUMN     "indoorSoundDb" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "outdoorSoundDb" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "maxPipeLengthM" INTEGER,
ADD COLUMN     "maxHeightDiffM" INTEGER,
ADD COLUMN     "chargelessPipeLengthM" DOUBLE PRECISION;
