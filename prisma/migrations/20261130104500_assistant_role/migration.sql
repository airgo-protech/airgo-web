-- Roles: ADMIN (everything) and ASSISTANT (portfolio only). Rename keeps any existing rows.
ALTER TYPE "AdminRole" RENAME VALUE 'STAFF' TO 'ASSISTANT';
ALTER TABLE "AdminUser" ALTER COLUMN "role" SET DEFAULT 'ASSISTANT';
