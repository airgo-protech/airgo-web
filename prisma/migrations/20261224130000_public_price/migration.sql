-- Price shown on the website, per size (null = ask for a quote). Editable in the admin.
ALTER TABLE "ProductSpec" ADD COLUMN "pricePublic" INTEGER;

-- First public prices: Daikin FTKB, FTKM and FTKZ.
UPDATE "ProductSpec" s SET "pricePublic" = v.price
FROM "Product" p, (VALUES
  ('daikin-ftkb-zv2s', 'FTKB09AV2S / RKB09AV2S', 13890),
  ('daikin-ftkb-zv2s', 'FTKB12AV2S / RKB12AV2S', 14890),
  ('daikin-ftkb-zv2s', 'FTKB15ZV2S / RKB15ZV2S', 18890),
  ('daikin-ftkb-zv2s', 'FTKB18ZV2S / RKB18ZV2S', 20890),
  ('daikin-ftkb-zv2s', 'FTKB24ZV2S / RKB24ZV2S', 25890),
  ('daikin-ftkm-yv2s', 'FTKM09YV2S / RKM09YV2S', 21890),
  ('daikin-ftkm-yv2s', 'FTKM12YV2S / RKM12YV2S', 25890),
  ('daikin-ftkm-yv2s', 'FTKM15YV2S / RKM15YV2S', 29890),
  ('daikin-ftkm-yv2s', 'FTKM18YV2S / RKM18YV2S', 33690),
  ('daikin-ftkm-yv2s', 'FTKM24YV2S / RKM24YV2S', 47890),
  ('daikin-ftkz-yv2s5', 'FTKZ09YV2S5 / RKZ09YV2S5', 29590),
  ('daikin-ftkz-yv2s5', 'FTKZ12YV2S5 / RKZ12YV2S5', 32890),
  ('daikin-ftkz-yv2s5', 'FTKZ15YV2S5 / RKZ15YV2S5', 37890),
  ('daikin-ftkz-yv2s5', 'FTKZ18YV2S5 / RKZ18YV2S5', 41890),
  ('daikin-ftkz-yv2s5', 'FTKZ24YV2S5 / RKZ24YV2S5', 53890)
) AS v(slug, unit_model, price)
WHERE p."id" = s."productId" AND p."slug" = v.slug AND s."unitModel" = v.unit_model;
