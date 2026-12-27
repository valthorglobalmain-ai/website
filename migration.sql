-- Additive only: no existing column, index or row is changed or removed.
ALTER TABLE "Lead" ADD COLUMN "ref" TEXT,
  ADD COLUMN "idempotencyKey" TEXT,
  ADD COLUMN "category" TEXT NOT NULL DEFAULT 'enquiry',
  ADD COLUMN "source" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "utm" JSONB;
CREATE UNIQUE INDEX "Lead_ref_key" ON "Lead"("ref");
CREATE UNIQUE INDEX "Lead_idempotencyKey_key" ON "Lead"("idempotencyKey");

CREATE TABLE "Counter" (
  "key" TEXT NOT NULL,
  "value" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "Counter_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "Delivery" (
  "id" TEXT NOT NULL,
  "leadId" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "nextAttempt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lockedUntil" TIMESTAMP(3),
  "lastError" TEXT NOT NULL DEFAULT '',
  "sentAt" TIMESTAMP(3),
  CONSTRAINT "Delivery_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Delivery_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "Delivery_leadId_channel_key" ON "Delivery"("leadId", "channel");
CREATE INDEX "Delivery_status_nextAttempt_idx" ON "Delivery"("status", "nextAttempt");

CREATE TABLE "ErrorLog" (
  "id" TEXT NOT NULL,
  "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "ref" TEXT NOT NULL DEFAULT '',
  "step" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "synced" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "ErrorLog_pkey" PRIMARY KEY ("id")
);
