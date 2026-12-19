/*
  Warnings:

  - Made the column `release_date` on table `record` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "record" ALTER COLUMN "release_date" SET NOT NULL;
