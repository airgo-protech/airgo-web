-- Airgo does not sell solar air conditioners: drop the Solar Hybrid
-- products (their specs cascade), the empty product type, and the flag.
DELETE FROM "Product" WHERE "solar" = true;
DELETE FROM "ProductType" WHERE "slug" = 'solar-hybrid'
  AND NOT EXISTS (SELECT 1 FROM "Product" p WHERE p."typeId" = "ProductType"."id");
ALTER TABLE "Product" DROP COLUMN "solar";

-- Seeded Tasaki brand copy mentioned Solar Hybrid; update it only if an admin hasn't edited it.
UPDATE "Brand" SET "description" = 'Tasaki แอร์แบรนด์ไทยที่ผลิตในประเทศไทย ครบทั้งแอร์บ้าน แอร์พาณิชย์ และระบบสำหรับงานโครงการ ตั้งแต่ติดผนัง ตั้ง/แขวน ฝังฝ้า ซ่อนในฝ้า ไปจนถึงตู้ตั้งพื้น'
  WHERE "slug" = 'tasaki' AND "description" = 'Tasaki แอร์แบรนด์ไทยที่ผลิตในประเทศไทย ครบทั้งแอร์บ้าน แอร์พาณิชย์ และระบบสำหรับงานโครงการ ตั้งแต่ติดผนัง ตั้ง/แขวน ฝังฝ้า ซ่อนในฝ้า ตู้ตั้งพื้น ไปจนถึง Solar Hybrid';
UPDATE "Brand" SET "descriptionEn" = 'Tasaki is a Thai air-conditioning brand manufactured in Thailand, covering residential, commercial and project systems: wall mounted, ceiling/floor, cassette, ceiling concealed and floor standing.'
  WHERE "slug" = 'tasaki' AND "descriptionEn" = 'Tasaki is a Thai air-conditioning brand manufactured in Thailand, covering residential, commercial and project systems: wall mounted, ceiling/floor, cassette, ceiling concealed, floor standing and Solar Hybrid.';
