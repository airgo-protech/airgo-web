-- FTKB 09 / 12: list only the current AV2S code (ZV2S dropped).
-- Renamed in place, because the seed upserts on (productId, btu, unitModel):
-- without this the new code would be added as a second row beside the old one.
UPDATE "ProductSpec" s SET "unitModel" = 'FTKB09AV2S / RKB09AV2S'
FROM "Product" p
WHERE p."id" = s."productId" AND p."slug" = 'daikin-ftkb-zv2s'
  AND s."unitModel" = 'FTKB09ZV2S / FTKB09AV2S / RKB09ZV2S / RKB09AV2S';

UPDATE "ProductSpec" s SET "unitModel" = 'FTKB12AV2S / RKB12AV2S'
FROM "Product" p
WHERE p."id" = s."productId" AND p."slug" = 'daikin-ftkb-zv2s'
  AND s."unitModel" = 'FTKB12ZV2S / FTKB12AV2S / RKB12ZV2S / RKB12AV2S';
