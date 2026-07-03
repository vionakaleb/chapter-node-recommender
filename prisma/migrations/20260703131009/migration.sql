-- CreateTable
CREATE TABLE "Book" (
    "workKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "authors" TEXT[],
    "subjects" TEXT[],
    "description" TEXT,
    "coverId" INTEGER,
    "firstPublished" INTEGER,
    "pageCount" INTEGER,
    "averageRating" DOUBLE PRECISION,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Book_pkey" PRIMARY KEY ("workKey")
);

-- CreateTable
CREATE TABLE "AICache" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AICache_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "Book_title_idx" ON "Book"("title");

-- CreateIndex
CREATE INDEX "AICache_expiresAt_idx" ON "AICache"("expiresAt");
