-- Data-only migration (no schema change). A no-op on a fresh database: there
-- the seed creates the catalogue already in this shape.

-- One cassette category for every brand: 4-way and round-flow (360°) cassettes
UPDATE "ProductType" SET "nameTh" = 'เครื่องปรับอากาศชนิดฝังฝ้า 4 ทิศทาง / รอบทิศทาง', "nameEn" = '4-Way / Round Flow Cassette'
WHERE "slug" = '4-way-cassette';
UPDATE "Product" SET "typeId" = (SELECT "id" FROM "ProductType" WHERE "slug" = '4-way-cassette')
WHERE "typeId" IN (SELECT "id" FROM "ProductType" WHERE "slug" = 'round-flow-cassette')
  AND EXISTS (SELECT 1 FROM "ProductType" WHERE "slug" = '4-way-cassette');
DELETE FROM "ProductType" t WHERE t."slug" = 'round-flow-cassette'
  AND NOT EXISTS (SELECT 1 FROM "Product" p WHERE p."typeId" = t."id");

-- Older / duplicate Daikin wall-mounted series: hidden (reversible in admin), not deleted
UPDATE "Product" SET "hidden" = true
WHERE "slug" IN ('daikin-ftkc-yv2s', 'daikin-ftkz-vv2s', 'daikin-ftkm-wv2s', 'daikin-ftkc-wv2s9', 'daikin-ftkf-xv2s', 'daikin-ftkq-xv2s');
