-- Year of each portfolio project, in the Buddhist era (พ.ศ.). Empty = unknown, not shown.
-- Editable in the admin. Only the State Railway project had its year on record (in its summary).
ALTER TABLE "Project" ADD COLUMN "yearBe" INTEGER;

UPDATE "Project" SET "yearBe" = 2566 WHERE "slug" = 'state-railway-of-thailand' AND "summary" LIKE '%ปี 2566%';
