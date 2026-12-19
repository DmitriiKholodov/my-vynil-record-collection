-- CreateTable
CREATE TABLE "record" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "cover" VARCHAR(500) NOT NULL,
    "description" VARCHAR(500),

    CONSTRAINT "record_pkey" PRIMARY KEY ("id")
);
