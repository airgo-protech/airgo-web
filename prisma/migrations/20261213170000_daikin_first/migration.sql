-- Data-only migration (no schema change): show Daikin before Tasaki wherever brands are listed.
UPDATE "Brand" SET "sortOrder" = 0 WHERE "slug" = 'daikin';
UPDATE "Brand" SET "sortOrder" = 1 WHERE "slug" = 'tasaki';
