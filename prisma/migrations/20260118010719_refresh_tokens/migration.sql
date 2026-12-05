-- Add the column nullable so existing refresh-token rows can be backfilled.
ALTER TABLE "RefreshToken" ADD COLUMN "jti" TEXT;

-- PostgreSQL provides md5 without requiring an extension. The primary key and
-- current timestamp make each generated value unique for the existing rows.
UPDATE "RefreshToken"
SET "jti" = md5("id" || ':' || clock_timestamp()::text || ':' || random()::text)
WHERE "jti" IS NULL;

ALTER TABLE "RefreshToken" ALTER COLUMN "jti" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_jti_key" ON "RefreshToken"("jti");
