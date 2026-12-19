/*
  Warnings:

  - Added the required column `author` to the `record` table without a default value. This is not possible if the table is not empty.
  - Made the column `description` on table `record` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "record_name_key";

-- AlterTable
ALTER TABLE "record" ADD COLUMN     "author" VARCHAR(200) NOT NULL,
ALTER COLUMN "name" SET DATA TYPE VARCHAR(200),
ALTER COLUMN "description" SET NOT NULL;
