-- Internal prices for the admin price page: our cost (encrypted by the
-- app, lib/costCrypto.ts) and competitors' prices.
-- The figures are entered in the admin, never in this (public) repository.
ALTER TABLE "ProductSpec" ADD COLUMN "costEncrypted" TEXT,
ADD COLUMN "refHomepro" INTEGER,
ADD COLUMN "refModernair" INTEGER;
