ALTER TABLE "content_categories" ADD COLUMN "translation_group" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
-- Categories that share an address are the languages of one category
UPDATE "content_categories" AS c SET "translation_group" = first."translation_group"
FROM (SELECT DISTINCT ON ("slug") "slug", "translation_group" FROM "content_categories" ORDER BY "slug", "locale") AS first
WHERE c."slug" = first."slug";--> statement-breakpoint
CREATE UNIQUE INDEX "content_categories_translation_locale_idx" ON "content_categories" USING btree ("translation_group","locale");