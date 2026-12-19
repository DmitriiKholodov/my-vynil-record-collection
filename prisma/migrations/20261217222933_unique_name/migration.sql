/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `record` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "record_name_key" ON "record"("name");
