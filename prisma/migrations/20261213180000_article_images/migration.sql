-- Data-only migration (no schema change): pictures that were missing after the move from the Wix blog.
-- Each statement only fills a gap, so anything set in the admin stays.
UPDATE "Article" SET "cover" = '/articles/home-ac-voltage.webp' WHERE "slug" = 'แรงดันไฟฟ้ากับแอร์บ้าน-แก้ไขอย่างไรเมื่อเกิดปัญหา' AND "cover" = '';
UPDATE "Article" SET "cover" = '/articles/home-garden-cooling.webp' WHERE "slug" = 'ที่อยู่อาศัยแต่ละแบบ-สามารถจัดสวนอย่างไร-จึงจะช่วยประหยัดพลังงาน' AND "cover" = '';
UPDATE "Article" SET "body" = replace("body", '**5. ปิดแอร์แล้ว แต่ไฟปุ่ม Power ยังเปิดอยู่ (กระพริบอยู่) เป็นเรื่องปกติหรือไม่**', '**5. ปิดแอร์แล้ว แต่ไฟปุ่ม Power ยังเปิดอยู่ (กระพริบอยู่) เป็นเรื่องปกติหรือไม่**' || E'\n\n![](/articles/power-light.webp)')
WHERE "slug" = '5-tips-เทคนิคเรื่องแอร์-ตอนที่-1' AND "body" NOT LIKE '%power-light.webp%';
